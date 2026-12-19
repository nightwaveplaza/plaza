import type Hls from 'hls.js';
import type { ErrorData } from 'hls.js';
import { effectScope, watch } from 'vue';
import { resolveArtwork } from '@app/utils/artwork.ts';
import { isHlsSupported } from '@web/audio/hlsSupport.ts';
import { useVolumeControl } from '@app/composables/player/useVolumeControl.ts';
import { PlayerState } from '@app/types';
import { useVisual } from '@web/audio/useVisual.ts';
import { useAppSettings } from '@app/composables/useAppSettings.ts';
import { useNowPlayingStatus } from '@app/composables/player/useNowPlayingStatus.ts';
import { usePlayerPlayback } from '@app/composables/player/usePlayerPlayback.ts';
import { useSleepTimer } from '@app/composables/useSleepTimer.ts';

const DEFAULT_TITLE = 'Nightwave Plaza - Online Vaporwave Radio';
const HLS_STREAM_URL = 'https://radio.plaza.one/hls';
const MP3_STREAM_URL = 'https://radio.plaza.one/mp3';
const MP3_LOW_STREAM_URL = 'https://radio.plaza.one/mp3_low';

const RECONNECT_DELAYS_MS = [1000, 2000, 4000, 8000, 15000];
const MAX_RECONNECT_ATTEMPTS = 8;
const MAX_HLS_NETWORK_RECOVERIES = 2;
const MEDIA_RECOVERY_COOLDOWN_MS = 5000;
const STALL_WATCHDOG_MS = 20000;
const STABLE_PLAYBACK_MS = 5000;

let isInitialized = false;
let hls: Hls | null = null;
let cachedHlsCtor: typeof Hls | null = null;
let hlsLoadPromise: Promise<typeof Hls> | null = null;
let audio: HTMLAudioElement | null = null;
let visualCanvas: HTMLCanvasElement | null = null;
let sessionId = 0;

let reconnectTimer: number | null = null;
let stallWatchdogTimer: number | null = null;
let stablePlaybackTimer: number | null = null;

let reconnectAttempt = 0;
let networkRecoveryAttempts = 0;
let lastMediaRecoveryAt = 0;
let lastPlaybackTime = 0;
let isRecovering = false;
let isOnlineListenerAttached = false;

let detachAudioListeners: (() => void) | null = null;

function loadHls(): Promise<typeof Hls> {
  if (cachedHlsCtor) {
    return Promise.resolve(cachedHlsCtor);
  }
  if (!hlsLoadPromise) {
    hlsLoadPromise = import('hls.js')
      .then(mod => {
        cachedHlsCtor = mod.default;
        return cachedHlsCtor;
      })
      .catch(err => {
        hlsLoadPromise = null;
        throw err;
      });
  }
  return hlsLoadPromise;
}

export function preloadHls(): void {
  const { useHls } = useAppSettings();
  if (isHlsSupported() && useHls.value && !cachedHlsCtor) {
    void loadHls().catch(() => {});
  }
}

/**
 * Shared singleton controller for web HTML5 / HLS audio playback and MediaSession
 */
export function useAudioPlayer(): {
  playAudio: () => void;
  stopAudio: () => void;
  setVisualCanvas: (canvas: HTMLCanvasElement | null) => void;
} {
  const { effectiveVolume } = useVolumeControl();
  const { prepareVisual, startVisual, stopVisual } = useVisual();
  const { useHls, lowQuality, visualizer } = useAppSettings();
  const { song, position, updatedAt } = useNowPlayingStatus();
  const { state } = usePlayerPlayback();
  const { sleepTime } = useSleepTimer();

  function clearReconnectTimer(): void {
    if (reconnectTimer !== null) {
      window.clearTimeout(reconnectTimer);
      reconnectTimer = null;
    }
  }

  function clearStallWatchdog(): void {
    if (stallWatchdogTimer !== null) {
      window.clearTimeout(stallWatchdogTimer);
      stallWatchdogTimer = null;
    }
  }

  function clearStablePlaybackTimer(): void {
    if (stablePlaybackTimer !== null) {
      window.clearTimeout(stablePlaybackTimer);
      stablePlaybackTimer = null;
    }
  }

  function handleWindowOnline(): void {
    if (reconnectTimer !== null || (state.value === PlayerState.LOADING && !audio)) {
      clearReconnectTimer();
      reconnectAttempt = 0;
      startStream(sessionId);
    }
  }

  function attachOnlineListener(): void {
    if (!isOnlineListenerAttached) {
      window.addEventListener('online', handleWindowOnline);
      isOnlineListenerAttached = true;
    }
  }

  function detachOnlineListener(): void {
    if (isOnlineListenerAttached) {
      window.removeEventListener('online', handleWindowOnline);
      isOnlineListenerAttached = false;
    }
  }

  function cleanupStream(): void {
    clearStallWatchdog();
    clearStablePlaybackTimer();
    stopVisual();

    if (hls) {
      hls.detachMedia();
      hls.destroy();
      hls = null;
    }

    if (detachAudioListeners) {
      detachAudioListeners();
      detachAudioListeners = null;
    }

    if (audio) {
      audio.pause();
      // Clear src and call load so browsers immediately close lingering Icecast/MP3 connections
      audio.removeAttribute('src');
      audio.load();
      audio.remove();
      audio = null;
    }

    lastPlaybackTime = 0;
  }

  function startStallWatchdog(currentSession: number): void {
    if (stallWatchdogTimer !== null) {
      return;
    }

    stallWatchdogTimer = window.setTimeout(() => {
      stallWatchdogTimer = null;
      if (currentSession !== sessionId) {
        return;
      }
      scheduleReconnect(currentSession);
    }, STALL_WATCHDOG_MS);
  }

  function scheduleReconnect(currentSession: number): void {
    if (currentSession !== sessionId || reconnectTimer !== null) {
      return;
    }

    cleanupStream();
    isRecovering = false;
    state.value = PlayerState.LOADING;

    // Wait for the browser online event instead of burning retries while offline
    if (!navigator.onLine) {
      return;
    }

    if (reconnectAttempt >= MAX_RECONNECT_ATTEMPTS) {
      stopAudio();
      return;
    }

    const baseDelay =
      RECONNECT_DELAYS_MS[Math.min(reconnectAttempt, RECONNECT_DELAYS_MS.length - 1)] ?? 15000;
    const jitter = baseDelay * 0.2 * (Math.random() * 2 - 1);
    const delay = Math.max(500, Math.round(baseDelay + jitter));
    reconnectAttempt += 1;

    reconnectTimer = window.setTimeout(() => {
      reconnectTimer = null;
      if (currentSession === sessionId) {
        startStream(currentSession);
      }
    }, delay);
  }

  function attemptPlay(
    currentSession: number,
    el: HTMLAudioElement,
    onPlaybackStarted: () => void,
  ): void {
    el.play()
      .then(() => {
        if (currentSession !== sessionId || audio !== el) {
          return;
        }
        onPlaybackStarted();
      })
      .catch((err: unknown) => {
        if (currentSession !== sessionId) {
          return;
        }
        if (err instanceof DOMException && err.name === 'AbortError') {
          return;
        }
        if (err instanceof DOMException && err.name === 'NotAllowedError') {
          stopAudio();
          return;
        }
        scheduleReconnect(currentSession);
      });
  }

  function startStream(currentSession: number): void {
    if (currentSession !== sessionId) {
      return;
    }

    cleanupStream();
    isRecovering = false;
    state.value = PlayerState.LOADING;

    const el = document.createElement('audio');
    el.crossOrigin = 'anonymous';
    el.volume = effectiveVolume.value / 100;
    audio = el;

    let visualStarted = false;

    const markPlaybackStarted = (): void => {
      if (currentSession !== sessionId || audio !== el) {
        return;
      }

      isRecovering = false;
      clearStallWatchdog();
      state.value = PlayerState.PLAYING;
      setMediaSessionState('playing');
      setMediaSessionActions();
      updateAudioMetadata();

      if (visualizer.value && visualCanvas && !visualStarted) {
        visualStarted = true;
        startVisual(el, visualCanvas);
      }

      if (stablePlaybackTimer === null) {
        stablePlaybackTimer = window.setTimeout(() => {
          stablePlaybackTimer = null;
          if (currentSession === sessionId && state.value === PlayerState.PLAYING) {
            reconnectAttempt = 0;
            networkRecoveryAttempts = 0;
          }
        }, STABLE_PLAYBACK_MS);
      }
    };

    const onPlaying = (): void => {
      markPlaybackStarted();
    };

    const onPause = (): void => {
      if (currentSession !== sessionId) {
        return;
      }
      // Stop live stream completely on OS/headset pause, including pauses during buffering,
      // unless HLS media recovery paused internally
      if (!isRecovering && !el.ended && !el.error) {
        stopAudio();
        return;
      }
      setMediaSessionState('paused');
    };

    const onStalled = (): void => {
      if (currentSession !== sessionId) {
        return;
      }
      startStallWatchdog(currentSession);
    };

    const onTimeUpdate = (): void => {
      if (currentSession !== sessionId) {
        return;
      }
      if (el.currentTime > lastPlaybackTime) {
        lastPlaybackTime = el.currentTime;
        clearStallWatchdog();
      }
    };

    const onEnded = (): void => {
      if (currentSession !== sessionId) {
        return;
      }
      scheduleReconnect(currentSession);
    };

    const onError = (): void => {
      if (currentSession !== sessionId) {
        return;
      }
      if (!hls) {
        scheduleReconnect(currentSession);
      }
    };

    el.addEventListener('playing', onPlaying);
    el.addEventListener('pause', onPause);
    el.addEventListener('waiting', onStalled);
    el.addEventListener('stalled', onStalled);
    el.addEventListener('timeupdate', onTimeUpdate);
    el.addEventListener('ended', onEnded);
    el.addEventListener('error', onError);

    detachAudioListeners = () => {
      el.removeEventListener('playing', onPlaying);
      el.removeEventListener('pause', onPause);
      el.removeEventListener('waiting', onStalled);
      el.removeEventListener('stalled', onStalled);
      el.removeEventListener('timeupdate', onTimeUpdate);
      el.removeEventListener('ended', onEnded);
      el.removeEventListener('error', onError);
    };

    const attachHls = (HlsCtor: typeof Hls): void => {
      const hlsInstance = new HlsCtor({
        backBufferLength: 30,
        lowLatencyMode: false,
        startLevel: lowQuality.value ? 0 : -1,
      });
      hlsInstance.autoLevelCapping = lowQuality.value ? 0 : -1;
      hls = hlsInstance;

      hlsInstance.on(HlsCtor.Events.MANIFEST_PARSED, () => {
        if (currentSession !== sessionId || hls !== hlsInstance) {
          return;
        }
        attemptPlay(currentSession, el, markPlaybackStarted);
      });

      hlsInstance.on(HlsCtor.Events.ERROR, (_event, data: ErrorData) => {
        if (currentSession !== sessionId || hls !== hlsInstance || !data.fatal) {
          return;
        }

        switch (data.type) {
          case HlsCtor.ErrorTypes.NETWORK_ERROR:
            if (networkRecoveryAttempts < MAX_HLS_NETWORK_RECOVERIES && navigator.onLine) {
              networkRecoveryAttempts += 1;
              state.value = PlayerState.LOADING;
              hlsInstance.startLoad();
            } else {
              scheduleReconnect(currentSession);
            }
            break;

          case HlsCtor.ErrorTypes.MEDIA_ERROR: {
            const now = Date.now();
            if (now - lastMediaRecoveryAt > MEDIA_RECOVERY_COOLDOWN_MS) {
              lastMediaRecoveryAt = now;
              isRecovering = true;
              state.value = PlayerState.LOADING;

              hlsInstance.once(HlsCtor.Events.MEDIA_ATTACHED, () => {
                if (currentSession === sessionId && audio === el && el.paused) {
                  attemptPlay(currentSession, el, markPlaybackStarted);
                }
              });
              hlsInstance.recoverMediaError();
            } else {
              scheduleReconnect(currentSession);
            }
            break;
          }

          default:
            scheduleReconnect(currentSession);
        }
      });

      hlsInstance.loadSource(HLS_STREAM_URL);
      hlsInstance.attachMedia(el);
    };

    const startMp3Stream = (): void => {
      const noCacheStr = 'nocache=' + Date.now();
      el.src = (lowQuality.value ? MP3_LOW_STREAM_URL : MP3_STREAM_URL) + '?' + noCacheStr;
      attemptPlay(currentSession, el, markPlaybackStarted);
    };

    if (isHlsSupported() && useHls.value) {
      if (cachedHlsCtor) {
        attachHls(cachedHlsCtor);
      } else {
        void loadHls()
          .then(HlsCtor => {
            if (currentSession !== sessionId || audio !== el) {
              return;
            }
            attachHls(HlsCtor);
          })
          .catch(() => {
            if (currentSession === sessionId && audio === el) {
              startMp3Stream();
            }
          });
      }
    } else {
      startMp3Stream();
    }
  }

  function setVisualCanvas(canvas: HTMLCanvasElement | null): void {
    visualCanvas = canvas;
  }

  function playAudio(): void {
    sessionId += 1;
    const currentSession = sessionId;

    clearReconnectTimer();
    reconnectAttempt = 0;
    networkRecoveryAttempts = 0;
    lastMediaRecoveryAt = 0;
    isRecovering = false;

    sleepTime.value = 0;
    state.value = PlayerState.LOADING;

    // Runs synchronously inside the click so AudioContext is not left suspended
    if (visualizer.value) {
      prepareVisual();
    }
    attachOnlineListener();
    startStream(currentSession);
  }

  function stopAudio(): void {
    sessionId += 1;

    clearReconnectTimer();
    detachOnlineListener();
    reconnectAttempt = 0;
    networkRecoveryAttempts = 0;
    lastMediaRecoveryAt = 0;
    isRecovering = false;

    cleanupStream();
    setMediaSessionState('none');
    state.value = PlayerState.IDLE;
    sleepTime.value = 0;
    document.title = DEFAULT_TITLE;
  }

  function updateAudioMetadata(): void {
    if (state.value === PlayerState.PLAYING) {
      document.title = `${song.artist} - ${song.title}`;
      updateMediaSession();
      updateMediaSessionPosition();
    }
  }

  function updateMediaSession(): void {
    if ('mediaSession' in navigator) {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: song.title,
        artist: song.artist,
        album: song.album,
        artwork: song.artwork_sm_src ? [{ src: resolveArtwork(song.artwork_sm_src) }] : [],
      });
    }
  }

  function setMediaSessionActions(): void {
    if (!('mediaSession' in navigator)) {
      return;
    }

    const actions: Array<[MediaSessionAction, MediaSessionActionHandler]> = [
      // Headsets and playerctl may send play while the stream is already active
      [
        'play',
        () => {
          if (state.value === PlayerState.IDLE) {
            playAudio();
          }
        },
      ],
      ['pause', stopAudio],
      ['stop', stopAudio],
    ];

    for (const [action, handler] of actions) {
      try {
        navigator.mediaSession.setActionHandler(action, handler);
      } catch {
        // Ignore actions unsupported by the current browser
      }
    }
  }

  function setMediaSessionState(playbackState: MediaSessionPlaybackState): void {
    if ('mediaSession' in navigator) {
      navigator.mediaSession.playbackState = playbackState;
    }
  }

  function updateMediaSessionPosition(): void {
    if (
      !('mediaSession' in navigator) ||
      typeof navigator.mediaSession.setPositionState !== 'function'
    ) {
      return;
    }
    if (song.length <= 0) {
      return;
    }

    const elapsed = updatedAt.value ? Math.floor(Date.now() / 1000 - updatedAt.value) : 0;
    const clampedPosition = Math.min(Math.max(0, position.value + elapsed), song.length);

    try {
      navigator.mediaSession.setPositionState({
        duration: song.length,
        position: clampedPosition,
      });
    } catch {
      // Ignore invalid position errors if metadata updates asynchronously
    }
  }

  if (!isInitialized) {
    const scope = effectScope(true);

    scope.run(() => {
      watch(effectiveVolume, newVolume => {
        if (audio) {
          audio.volume = newVolume / 100;
        }
      });

      watch(
        () => song.id,
        () => {
          updateAudioMetadata();
        },
      );
    });

    isInitialized = true;
  }

  return { playAudio, stopAudio, setVisualCanvas };
}

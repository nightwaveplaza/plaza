import { onMounted, onUnmounted, watch, type WatchHandle } from 'vue';
import { useWindows } from '@app/composables/useWindows.ts';
import { useNewsPopup } from '@app/composables/useNewsPopup.ts';
import { useNowPlayingStatus } from '@app/composables/player/useNowPlayingStatus.ts';
import { usePlatform } from '@app/platform/index.ts';
import { Win } from '@app/types';

const MIN_LOADING_DURATION_MS = 1000;

/**
 * Coordinates the initial Win.LOADING display and transition to Win.PLAYER once status arrives
 */
export function usePlayerStartup(): void {
  const { openWindow, closeWindow } = useWindows();
  const { openNewsIfUpdated } = useNewsPopup();
  const { auth, preloadAudio } = usePlatform();
  const { song } = useNowPlayingStatus();

  let stopSongWatch: WatchHandle | null = null;
  let openTimer: number | null = null;
  let preloaded = false;

  function scheduleAudioPreload(): void {
    if (preloaded || !preloadAudio) {
      return;
    }
    preloaded = true;

    if (typeof window.requestIdleCallback === 'function') {
      window.requestIdleCallback(() => preloadAudio());
    } else {
      window.setTimeout(() => preloadAudio(), 300);
    }
  }

  function openPlayer(): void {
    openWindow(Win.PLAYER);
    closeWindow(Win.LOADING);
    openNewsIfUpdated();
    scheduleAudioPreload();
  }

  onMounted(() => {
    auth.restoreSession();

    if (song.id) {
      openPlayer();
      return;
    }

    const loadingShownAt = performance.now();
    openWindow(Win.LOADING);

    stopSongWatch = watch(
      () => song.id,
      id => {
        if (!id) {
          return;
        }
        stopSongWatch?.();
        stopSongWatch = null;

        // Preload audio chunk while any remaining loading delay finishes
        scheduleAudioPreload();

        const remaining = Math.max(0, MIN_LOADING_DURATION_MS - (performance.now() - loadingShownAt));
        if (remaining === 0) {
          openPlayer();
        } else {
          openTimer = window.setTimeout(openPlayer, remaining);
        }
      },
    );
  });

  onUnmounted(() => {
    stopSongWatch?.();
    stopSongWatch = null;
    if (openTimer !== null) {
      window.clearTimeout(openTimer);
      openTimer = null;
    }
  });
}

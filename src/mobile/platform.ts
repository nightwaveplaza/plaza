import { ref, watch } from 'vue';
import { definePlatform } from '@app/platform/index.ts';
import { usePlayerPlayback } from '@app/composables/player/usePlayerPlayback.ts';
import { useSleepTimer } from '@app/composables/useSleepTimer.ts';
import { useAppSettings } from '@app/composables/useAppSettings.ts';
import { useBackgrounds } from '@app/composables/useBackgrounds.ts';
import { themeColors } from '@app/composables/useThemeColor.ts';
import { useWindows } from '@app/composables/useWindows.ts';
import { useAuth } from '@app/composables/useAuth.ts';
import { initAppSocket } from '@app/services/initAppSocket.ts';
import { addRequestInterceptor } from '@app/api/index.ts';
import { authApi } from '@app/api/auth.api.ts';
import {
  BackgroundType,
  PlayerState,
  type UserLoginForm,
  type UserLoginResource,
  Win,
} from '@app/types';
import { Native } from '@mobile/bridge/native.ts';

const hostVersion = ref('');
const isFullscreen = ref(false);
let bearerToken: string | null = null;

const { state } = usePlayerPlayback();
const { sleepTime } = useSleepTimer();
const { theme, language, lowQuality } = useAppSettings();
const { background, activeImage, backgroundType, isAnimationMode } = useBackgrounds();

export function syncBackgroundNative(): void {
  const image = activeImage.value;
  if (backgroundType.value === BackgroundType.ANIMATION && !image) {
    return;
  }

  // Static pictures render in the webview layer so tiling and transparent patterns work
  if (!isAnimationMode.value || !image) {
    Native.setBackground('solid');
    return;
  }

  if (typeof AndroidInterface !== 'undefined') {
    Native.setBackground(image.src);
  } else {
    Native.setBackground(image.video_src || image.src);
  }
}

export default definePlatform({
  features: {
    visualizer: false,
    volume: false,
    hls: false,
    rememberMe: false,
    orientationOnlyResize: true,
    windowResize: false,
  },
  hostVersion,
  audio: {
    play(): void {
      state.value = PlayerState.LOADING;
      sleepTime.value = 0;
      Native.playAudio();
    },
    stop(): void {
      Native.stopAudio();
      sleepTime.value = 0;
      state.value = PlayerState.IDLE;
    },
  },
  auth: {
    async login(form: UserLoginForm): Promise<UserLoginResource> {
      const res = await authApi.token(form);
      if (res.token) {
        bearerToken = res.token;
        Native.setAuthToken(res.token);
      }
      return res;
    },
    async restoreSession(): Promise<void> {
      try {
        const token = await Native.getAuthToken();
        bearerToken = token || null;
        if (!bearerToken) {
          return;
        }
        await useAuth().fetchUser();
      } catch {
        bearerToken = null;
      }
    },
    clearSession(): void {
      if (bearerToken !== null) {
        bearerToken = null;
        Native.setAuthToken(null);
      }
    },
  },
  fullscreen: {
    supported: true,
    isFullscreen,
    toggle(): void {
      isFullscreen.value = !isFullscreen.value;
      Native.toggleFullscreen();
    },
  },
  install(): void {
    addRequestInterceptor(config => {
      if (bearerToken) {
        config.headers['Authorization'] = `Bearer ${bearerToken}`;
      }
      return config;
    });

    Native.getAppVersion()
      .then(version => {
        hostVersion.value = version;
      })
      .catch(() => {});

    window.addEventListener('player:playing', ((e: CustomEvent) => {
      state.value = e.detail ? PlayerState.PLAYING : PlayerState.IDLE;
    }) as EventListener);

    window.addEventListener('player:buffering', (() => {
      state.value = PlayerState.LOADING;
    }) as EventListener);

    window.addEventListener('player:sleeptime', ((e: CustomEvent) => {
      sleepTime.value = e.detail;
    }) as EventListener);

    watch(sleepTime, t => {
      Native.setSleepTimer(t);
    });

    watch(
      theme,
      value => {
        const color = themeColors[value as keyof typeof themeColors];
        if (color) {
          Native.setThemeColor(color);
        }
      },
      { immediate: true },
    );

    watch(lowQuality, value => {
      Native.setAudioQuality(value);
    });

    watch(language, value => {
      if (value) {
        Native.setLanguage(value);
      }
    });

    watch([() => background.value.color, activeImage, backgroundType], () => {
      syncBackgroundNative();
    });

    window.addEventListener('app:start', syncBackgroundNative);

    const socket = initAppSocket();
    window.addEventListener('app:stop', () => {
      socket.disconnect();
    });
    window.addEventListener('app:start', () => {
      socket.connect();
    });

    const { openWindow, closeWindow } = useWindows();
    const { isSigned } = useAuth();

    window.addEventListener('window:open', ((e: CustomEvent) => {
      const name = e.detail;
      if ((name === 'user-favorites' || name === 'user') && !isSigned.value) {
        openWindow(Win.USER_LOGIN);
        return;
      }
      openWindow(name);
    }) as EventListener);

    window.addEventListener('window:close', ((e: CustomEvent) => {
      closeWindow(e.detail);
    }) as EventListener);
  },
});

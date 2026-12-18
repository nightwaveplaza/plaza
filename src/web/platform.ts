import { ref, type App } from 'vue';
import type { AxiosError, InternalAxiosRequestConfig } from 'axios';
import { definePlatform } from '@app/platform/index.ts';
import { isHlsSupported } from '@web/audio/hlsSupport.ts';
import { preloadHls, useAudioPlayer } from '@web/audio/useAudioPlayer.ts';
import { useAuth } from '@app/composables/useAuth.ts';
import api, { addResponseErrorInterceptor, retryRequest } from '@app/api/index.ts';
import { authApi } from '@app/api/auth.api.ts';
import WinPlayerVisual from '@web/components/WinPlayerVisual.vue';
import WinPlayerVolume from '@web/components/WinPlayerVolume.vue';

interface RetryableRequestConfig extends InternalAxiosRequestConfig {
  _retried?: boolean;
}

const { playAudio, stopAudio } = useAudioPlayer();
const isFullscreen = ref(Boolean(document.fullscreenElement));
let refreshPromise: Promise<unknown> | null = null;

async function interceptCsrfError(err: AxiosError): Promise<unknown> {
  const config = err.config as RetryableRequestConfig | undefined;
  if (!err.response || !config) {
    return Promise.reject(err);
  }

  if (err.response.status === 419 && config.url !== '/auth/csrf-cookie' && !config._retried) {
    config._retried = true;
    if (!refreshPromise) {
      refreshPromise = api.get('/auth/csrf-cookie').finally(() => {
        refreshPromise = null;
      });
    }
    await refreshPromise;
    return retryRequest(config);
  }

  return Promise.reject(err);
}

export default definePlatform({
  features: {
    visualizer: true,
    volume: true,
    hls: isHlsSupported(),
    rememberMe: true,
    orientationOnlyResize: false,
    windowResize: true,
  },
  hostVersion: ref(''),
  audio: {
    play: playAudio,
    stop: stopAudio,
  },
  auth: {
    login: form => authApi.login(form),
    restoreSession: () => useAuth().fetchUser(),
    clearSession: () => {},
  },
  fullscreen: {
    supported: document.fullscreenEnabled,
    isFullscreen,
    toggle(): void {
      if (document.fullscreenElement) {
        document.exitFullscreen().catch(() => {});
      } else {
        document.getElementById('app')?.requestFullscreen().catch(() => {});
      }
    },
  },
  preloadAudio: () => preloadHls(),
  install(app: App): void {
    app.component('WinPlayerVisual', WinPlayerVisual);
    app.component('WinPlayerVolume', WinPlayerVolume);
    addResponseErrorInterceptor(interceptCsrfError);
    document.addEventListener('fullscreenchange', () => {
      isFullscreen.value = Boolean(document.fullscreenElement);
    });
  },
});

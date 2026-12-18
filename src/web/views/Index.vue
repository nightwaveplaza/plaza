<template>
  <span v-if="false" />
</template>

<script setup lang="ts">
  import { onBeforeUnmount, onMounted, watch } from 'vue';
  import { useWindows } from '@app/composables/useWindows.ts';
  import { useNewsPopup } from '@app/composables/useNewsPopup.ts';
  import { usePlatform } from '@app/platform/index.ts';
  import { useAppSettings } from '@app/composables/useAppSettings.ts';
  import { loadLocale } from '@locales/_i18n.ts';
  import { Win } from '@app/types';
  import { useNowPlayingStatus } from '@app/composables/player/useNowPlayingStatus.ts';
  import { initAppSocket } from '@app/services/initAppSocket.ts';

  const { openWindow, closeWindow } = useWindows();
  const { openNewsIfUpdated } = useNewsPopup();
  const platform = usePlatform();
  const { auth } = platform;
  const { language } = useAppSettings();
  const { song } = useNowPlayingStatus();

  initAppSocket();

  let localeReady: Promise<void> = Promise.resolve();
  let hasOpenedPlayer = false;
  let stopSongWatch: (() => void) | undefined;

  onMounted(() => {
    openWindow(Win.LOADING);
    localeReady = loadLocale(language.value);
    auth.restoreSession();

    stopSongWatch = watch(
      () => song.id,
      async id => {
        if (!id || hasOpenedPlayer) {
          return;
        }
        hasOpenedPlayer = true;
        stopSongWatch?.();

        await localeReady.catch(() => {});
        openWindow(Win.PLAYER);
        closeWindow(Win.LOADING);
        openNewsIfUpdated();

        if (typeof window.requestIdleCallback === 'function') {
          window.requestIdleCallback(() => platform.preloadAudio?.());
        } else {
          window.setTimeout(() => platform.preloadAudio?.(), 300);
        }
      },
      { immediate: true },
    );

    if (hasOpenedPlayer) {
      stopSongWatch();
    }
  });

  onBeforeUnmount(() => {
    stopSongWatch?.();
  });
</script>

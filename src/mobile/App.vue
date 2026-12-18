<template>
  <div
    :data-theme="themeName"
    :style="desktopStyle"
    class="app-desktop"
    @pointerdown.self="clearActiveWindow"
  >
    <win-window
      v-for="window in openedWindows"
      :id="window.id"
      :key="window.id"
      :component="window.component"
    />
    <win-taskbar />
  </div>
</template>

<script setup lang="ts">
  import { computed, onBeforeUnmount, onMounted, watch } from 'vue';
  import { Native } from '@mobile/bridge/native';
  import { useWindows } from '@app/composables/useWindows.ts';
  import { useWindowKeyboard } from '@app/composables/useWindowKeyboard.ts';
  import { useAppSettings } from '@app/composables/useAppSettings.ts';
  import { useBackgrounds } from '@app/composables/useBackgrounds.ts';
  import { usePlatform } from '@app/platform/index.ts';
  import { Win } from '@app/types';
  import { useNowPlayingStatus } from '@app/composables/player/useNowPlayingStatus.ts';
  import { useNewsPopup } from '@app/composables/useNewsPopup.ts';
  import { loadLocale } from '@locales/_i18n.ts';

  const { openWindow, openedWindows, closeWindow, clearActiveWindow } = useWindows();
  useWindowKeyboard();
  const { themeName, language } = useAppSettings();
  const { desktopBackgroundStyle, hasBackgroundImage, isAnimationMode, initBackground } =
    useBackgrounds();

  const desktopStyle = computed(() =>
    isAnimationMode.value && hasBackgroundImage.value
      ? { backgroundColor: 'transparent' }
      : desktopBackgroundStyle.value,
  );
  const { openNewsIfUpdated } = useNewsPopup();
  const { auth } = usePlatform();

  const { song } = useNowPlayingStatus();

  let localeReady: Promise<void> = Promise.resolve();
  let hasOpenedPlayer = false;
  let stopSongWatch: (() => void) | undefined;

  onMounted(() => {
    openWindow(Win.LOADING);
    localeReady = loadLocale(language.value);
    void initBackground();
    setTimeout(() => Native.onReady(), 1000); // let loading animation play a bit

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

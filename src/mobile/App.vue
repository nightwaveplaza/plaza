<template>
  <div
    :class="themeName"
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
  import { computed, onMounted, watch } from 'vue';
  import { Native } from '@mobile/bridge/native';
  import { useWindows } from '@app/composables/useWindows.ts';
  import { useWindowKeyboard } from '@app/composables/useWindowKeyboard.ts';
  import { useAppSettings } from '@app/composables/useAppSettings.ts';
  import { useBackgrounds } from '@app/composables/useBackgrounds.ts';
  import { usePlatform } from '@app/platform/index.ts';
  import { Win } from '@app/types';
  import { syncBackgroundNative } from '@mobile/platform.ts';
  import { useThemeColor } from '@app/composables/useThemeColor.ts';
  import { useNowPlayingStatus } from '@app/composables/player/useNowPlayingStatus.ts';
  import { useNewsPopup } from '@app/composables/useNewsPopup.ts';

  const { openWindow, openedWindows, closeWindow, clearActiveWindow } = useWindows();
  useWindowKeyboard();
  const { themeName } = useAppSettings();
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

  // Automatically apply theme color to browser
  useThemeColor();
  initBackground().then(() => {
    syncBackgroundNative();
  });

  onMounted(() => {
    openWindow(Win.LOADING);
    setTimeout(() => Native.onReady(), 1000); // let loading animation play a bit

    auth.restoreSession();
  });

  // waiting for the first status response then check news and open up player
  watch(
    () => song.id,
    () => {
      openWindow(Win.PLAYER);
      closeWindow(Win.LOADING);
      openNewsIfUpdated();
    },
    { once: true },
  );
</script>

<template>
  <div
    :class="themeName"
    :data-theme="themeName"
    :style="{ backgroundColor: isColorMode ? backgroundColor : 'transparent' }"
    class="app-desktop"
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
  import { onMounted, watch } from 'vue';
  import { Native } from '@mobile/bridge/native';
  import { useI18n } from 'vue-i18n';
  import { useWindows } from '@app/composables/useWindows.ts';
  import { useAppSettings } from '@app/composables/useAppSettings.ts';
  import { useBackgrounds } from '@app/composables/useBackgrounds.ts';
  import { usePlatform } from '@app/platform/index.ts';
  import { Win } from '@app/types';
  import { syncBackgroundNative } from '@mobile/platform.ts';
  import { useThemeColor } from '@app/composables/useThemeColor.ts';
  import { useNowPlayingStatus } from '@app/composables/player/useNowPlayingStatus.ts';
  import { useNewsPopup } from '@app/composables/useNewsPopup.ts';
  import { watchOnce } from '@vueuse/core';

  const i18n = useI18n();
  const { openWindow, openedWindows, closeWindow } = useWindows();
  const { themeName, language } = useAppSettings();
  const { backgroundColor, isColorMode, initBackground } = useBackgrounds();
  const { openNewsIfUpdated } = useNewsPopup();
  const { auth } = usePlatform();

  const { song } = useNowPlayingStatus();

  // Automatically apply theme color to browser
  useThemeColor();
  initBackground().then(() => {
    syncBackgroundNative();
  });

  watch(
    () => language.value,
    () => {
      i18n.locale.value = language.value;
    },
  );

  onMounted(() => {
    // todo
    i18n.locale.value = language.value;

    openWindow(Win.LOADING);
    setTimeout(() => Native.onReady(), 1000); // let loading animation play a bit

    auth.restoreSession();
  });

  // waiting for the first status response then check news and open up player
  watchOnce(
    () => song.id,
    () => {
      openWindow(Win.PLAYER);
      closeWindow(Win.LOADING);
      openNewsIfUpdated();
    },
  );
</script>

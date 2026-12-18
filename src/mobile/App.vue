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
  import { computed, onMounted } from 'vue';
  import { Native } from '@mobile/bridge/native';
  import { useWindows } from '@app/composables/useWindows.ts';
  import { useWindowKeyboard } from '@app/composables/useWindowKeyboard.ts';
  import { useAppSettings } from '@app/composables/useAppSettings.ts';
  import { useBackgrounds } from '@app/composables/useBackgrounds.ts';
  import { useAppStartup } from '@app/composables/useAppStartup.ts';

  const { openedWindows, clearActiveWindow } = useWindows();
  useWindowKeyboard();
  const { themeName } = useAppSettings();
  const { desktopBackgroundStyle, hasBackgroundImage, isAnimationMode, initBackground } =
    useBackgrounds();

  const desktopStyle = computed(() =>
    isAnimationMode.value && hasBackgroundImage.value
      ? { backgroundColor: 'transparent' }
      : desktopBackgroundStyle.value,
  );

  const { startStartup } = useAppStartup();

  onMounted(() => {
    startStartup();
    void initBackground();
    setTimeout(() => Native.onReady(), 1000); // let loading animation play a bit
  });
</script>

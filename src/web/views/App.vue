<template>
  <div
    class="app-desktop"
    :data-theme="themeName"
    :style="desktopBackgroundStyle"
    @pointerdown.self="clearActiveWindow"
  >
    <router-view />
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
  import { useWindows } from '@app/composables/useWindows.ts';
  import { useWindowKeyboard } from '@app/composables/useWindowKeyboard.ts';
  import { useRouter } from 'vue-router';
  import { useAppSettings } from '@app/composables/useAppSettings.ts';
  import { useBackgrounds } from '@app/composables/useBackgrounds.ts';
  import { useThemeColor } from '@app/composables/useThemeColor.ts';

  const router = useRouter();
  const { openedWindows, clearActiveWindow } = useWindows();
  useWindowKeyboard();
  const { themeName } = useAppSettings();

  const { desktopBackgroundStyle, initBackground } = useBackgrounds();

  // Automatically apply theme color to browser
  useThemeColor();

  onMounted(() => {
    void initBackground();
  });

  // Redirect to index if all windows are closed
  watch(
    () => openedWindows.value,
    n => {
      if (Object.keys(n).length === 0) {
        router.push({ name: 'index' });
      }
    },
    { deep: true },
  );
</script>

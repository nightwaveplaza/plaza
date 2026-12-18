<template>
  <span v-if="false" />
</template>

<script setup lang="ts">
  import { onMounted } from 'vue';
  import { useAppStartup } from '@app/composables/useAppStartup.ts';
  import { usePlatform } from '@app/platform/index.ts';
  import { initAppSocket } from '@app/services/initAppSocket.ts';

  const platform = usePlatform();

  initAppSocket();

  const { startStartup } = useAppStartup({
    onPlayerOpen: () => {
      if (typeof window.requestIdleCallback === 'function') {
        window.requestIdleCallback(() => platform.preloadAudio?.());
      } else {
        window.setTimeout(() => platform.preloadAudio?.(), 300);
      }
    },
  });

  onMounted(() => {
    startStartup();
  });
</script>

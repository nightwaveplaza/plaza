<template>
  <img
    v-if="artwork"
    class="artwork-viewer"
    :src="artwork.src"
    :alt="artwork.alt"
    draggable="false"
  />
</template>

<script setup lang="ts">
  import { computed, inject, type Ref } from 'vue';
  import { useWindows } from '@app/composables/useWindows.ts';
  import type { ArtworkWindowParams } from '@app/types';

  const { openedWindows } = useWindows();
  const winId = inject<Ref<string>>('windowId')!;
  const artwork = computed(() => openedWindows.value[winId.value]?.params as ArtworkWindowParams);
</script>

<style scoped>
  .artwork-viewer {
    flex: 1;
    width: 100%;
    min-height: 0;
    object-fit: contain;
    background: var(--artwork-placeholder-bg);
  }
</style>

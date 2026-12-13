<template>
  <div class="content-loading win-loading-overlay" :style="overlayStyle">
    <win-sprite
      :src="loadingSpriteUrl"
      :src2x="loadingSprite2xUrl"
      :frame-width="32"
      :frame-height="32"
      :frames="15"
      :frame-duration="100"
      aria-hidden="true"
    />
  </div>
</template>

<script setup lang="ts">
  import { computed } from 'vue';
  import WinSprite from '@ui/components/data/WinSprite.vue';
  import loadingSpriteUrl from '@ui/styles/icons/loading.png';
  import loadingSprite2xUrl from '@ui/styles/icons/loading@2x.png';

  const props = defineProps<{
    minHeight?: string | number;
  }>();

  const overlayStyle = computed<Record<string, string> | undefined>(() => {
    if (props.minHeight === undefined) {
      return undefined;
    }
    const value = typeof props.minHeight === 'number' ? `${props.minHeight}px` : props.minHeight;
    return { minHeight: value };
  });
</script>

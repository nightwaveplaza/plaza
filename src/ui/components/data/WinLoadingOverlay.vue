<template>
  <div class="content-loading win-loading-overlay" :style="overlayStyle" />
</template>

<script setup lang="ts">
  import { computed } from 'vue';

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

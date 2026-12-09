<template>
  <div class="win-panel" :class="`win-panel--pad-${padding}`">
    <slot />
  </div>
</template>

<script setup lang="ts">
  import type { UiSpacing } from '@ui/types.ts';

  withDefaults(
    defineProps<{
      padding?: UiSpacing;
    }>(),
    {
      padding: 'md',
    },
  );
</script>

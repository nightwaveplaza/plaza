<template>
  <div
    class="win-window-body"
    :class="[
      `win-pad--${padding}`,
      `win-gap--${gap}`,
      { 'win-window-body--fill': fillHeight },
    ]"
  >
    <slot />
  </div>
</template>

<script setup lang="ts">
  import type { UiSpacing } from '@ui/types.ts';

  withDefaults(
    defineProps<{
      padding?: UiSpacing;
      gap?: UiSpacing;
      fillHeight?: boolean;
    }>(),
    {
      padding: 'md',
      gap: 'md',
      fillHeight: false,
    },
  );
</script>

<template>
  <div
    class="win-stack"
    :class="[`win-gap--${gap}`, `win-align--${align}`, { 'win-flex-grow': grow }]"
  >
    <slot />
  </div>
</template>

<script setup lang="ts">
  import type { UiSpacing } from '@ui/types.ts';

  withDefaults(
    defineProps<{
      gap?: UiSpacing;
      align?: 'stretch' | 'start' | 'center' | 'end';
      grow?: boolean;
    }>(),
    {
      gap: 'sm',
      align: 'stretch',
      grow: false,
    },
  );
</script>

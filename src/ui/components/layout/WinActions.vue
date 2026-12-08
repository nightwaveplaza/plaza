<template>
  <div
    class="win-actions"
    :class="[
      `win-gap--${gap}`,
      `win-justify--${align}`,
      {
        'win-actions--column': direction === 'column',
        'win-actions--row-mobile': direction === 'column' && rowMobile,
      },
    ]"
  >
    <slot />
  </div>
</template>

<script setup lang="ts">
  import type { UiSpacing } from '@ui/types.ts';

  withDefaults(
    defineProps<{
      align?: 'start' | 'center' | 'end' | 'between';
      gap?: UiSpacing;
      direction?: 'row' | 'column';
      rowMobile?: boolean;
    }>(),
    {
      align: 'end',
      gap: 'sm',
      direction: 'row',
      rowMobile: false,
    },
  );
</script>

<template>
  <div
    class="win-row"
    :class="[
      `win-gap--${gap}`,
      `win-align--${align}`,
      `win-justify--${justify}`,
      {
        'win-row--wrap': wrap,
        'win-row--equal': equal,
        'win-row--stack-mobile': stackMobile,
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
      gap?: UiSpacing;
      align?: 'stretch' | 'start' | 'center' | 'end';
      justify?: 'start' | 'center' | 'end' | 'between';
      wrap?: boolean;
      equal?: boolean;
      stackMobile?: boolean;
    }>(),
    {
      gap: 'sm',
      align: 'center',
      justify: 'start',
      wrap: false,
      equal: false,
      stackMobile: false,
    },
  );
</script>

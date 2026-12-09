<template>
  <div ref="memo" class="win-memo is-selectable" :class="`win-memo--pad-${padding}`">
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
      padding: 'sm',
    },
  );
</script>

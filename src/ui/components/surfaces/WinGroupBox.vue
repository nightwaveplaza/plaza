<template>
  <div class="win-group-box">
    <div class="win-group-box__label">
      <span>
        <slot name="title">{{ title }}</slot>
      </span>
    </div>
    <div class="win-group-box__body" :class="`win-group-box__body--pad-${padding}`">
      <slot name="content">
        <slot />
      </slot>
    </div>
  </div>
</template>

<script setup lang="ts">
  import type { UiSpacing } from '@ui/types.ts';

  withDefaults(
    defineProps<{
      title?: string;
      padding?: UiSpacing;
    }>(),
    {
      title: '',
      padding: 'md',
    },
  );
</script>

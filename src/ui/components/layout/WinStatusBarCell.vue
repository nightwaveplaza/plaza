<template>
  <div
    class="cell win-statusbar__cell"
    :class="{
      'win-statusbar__cell--grow': grow,
      'win-statusbar__cell--truncate': truncate,
    }"
  >
    <slot />
  </div>
</template>

<script setup lang="ts">
  withDefaults(
    defineProps<{
      grow?: boolean;
      truncate?: boolean;
    }>(),
    {
      grow: false,
      truncate: false,
    },
  );
</script>

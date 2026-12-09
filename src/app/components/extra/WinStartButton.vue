<template>
  <win-button
    icon="win_start"
    class="btn-start"
    :class="{ active: isOpen }"
    :block="block"
    compact
    @click="toggleMenu"
  ></win-button>
</template>

<script setup lang="ts">
  import { useStartMenu } from '@app/composables/useStartMenu.ts';

  withDefaults(
    defineProps<{
      block?: boolean;
    }>(),
    {
      block: false,
    },
  );

  const { isOpen, toggleMenu } = useStartMenu();
</script>

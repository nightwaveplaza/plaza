<template>
  <div class="win-toolbar" role="toolbar" :aria-label="label">
    <slot />
  </div>
</template>

<script setup lang="ts">
  defineProps<{
    label?: string;
  }>();
</script>

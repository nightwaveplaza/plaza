<template>
  <span v-if="false" />
</template>

<script setup lang="ts">
  import { initAppSocket } from '@app/services/initAppSocket.ts';
  import { usePlayerStartup } from '@app/composables/usePlayerStartup.ts';

  initAppSocket();
  usePlayerStartup();
</script>

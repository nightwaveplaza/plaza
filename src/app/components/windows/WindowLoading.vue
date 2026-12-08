<template>
  <win-window-body gap="sm">
    <p class="text-center mb-0">
      <strong>{{ t('loading') }}</strong>
    </p>
    <win-loading-bar />
  </win-window-body>
</template>

<script setup lang="ts">
  import { useI18n } from 'vue-i18n';

  const { t } = useI18n();
</script>

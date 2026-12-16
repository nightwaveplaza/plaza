<template>
  <win-group-box :title="t('win.settings.audio_quality')">
    <win-stack gap="sm">
      <win-checkbox v-model="lowQuality">
        {{ t('win.settings.low_quality') }}
      </win-checkbox>
      <win-checkbox v-if="features.hls" v-model="useHls">HLS</win-checkbox>
    </win-stack>
  </win-group-box>
</template>

<script setup lang="ts">
  import { useI18n } from 'vue-i18n';
  import { usePlatform } from '@app/platform/index.ts';

  const lowQuality = defineModel<boolean>('lowQuality', { required: true });
  const useHls = defineModel<boolean>('useHls', { required: true });

  const { t } = useI18n();
  const { features } = usePlatform();
</script>

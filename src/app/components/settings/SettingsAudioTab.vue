<template>
  <win-stack gap="md" class="settings-audio-tab">
    <win-group-box :title="t('win.settings.audio_quality')">
      <div class="audio-group">
        <win-icon icon="audio_quality" :size="32" class="audio-group__icon" />
        <win-stack
          gap="sm"
          role="radiogroup"
          :aria-label="t('win.settings.audio_quality')"
          class="audio-group__content"
        >
          <win-radio v-model="qualityMode" name="audio-quality" value="standard">
            {{ t('win.settings.audio_quality_standard') }}
          </win-radio>
          <win-radio v-model="qualityMode" name="audio-quality" value="low">
            {{ t('win.settings.audio_quality_low') }}
          </win-radio>
        </win-stack>
      </div>
    </win-group-box>

    <win-group-box v-if="features.hls" :title="t('win.settings.audio_format')">
      <div class="audio-group">
        <win-icon icon="audio_format" :size="32" class="audio-group__icon" />
        <win-stack
          gap="sm"
          role="radiogroup"
          :aria-label="t('win.settings.audio_format')"
          class="audio-group__content"
        >
          <win-radio v-model="formatMode" name="audio-format" value="hls">
            {{ t('win.settings.audio_format_hls') }}
          </win-radio>
          <win-radio v-model="formatMode" name="audio-format" value="mp3">
            {{ t('win.settings.audio_format_mp3') }}
          </win-radio>
        </win-stack>
      </div>
    </win-group-box>

    <win-group-box v-if="features.visualizer" :title="t('win.settings.audio_visualization')">
      <div class="audio-group">
        <win-icon icon="audio_visualizer" :size="32" class="audio-group__icon" />
        <div class="audio-group__content">
          <win-checkbox v-model="visualizer">
            {{ t('win.settings.audio_visualization_enable') }}
          </win-checkbox>
        </div>
      </div>
    </win-group-box>

    <win-panel class="audio-note">
      <div class="audio-note__body">
        <win-icon icon="msg_information" :size="16" class="audio-note__icon" />
        <p class="audio-note__text">{{ t('win.settings.audio_restart_note') }}</p>
      </div>
    </win-panel>
  </win-stack>
</template>

<script setup lang="ts">
  import { computed } from 'vue';
  import { useI18n } from 'vue-i18n';
  import { usePlatform } from '@app/platform/index.ts';

  type AudioQualityMode = 'standard' | 'low';
  type AudioFormatMode = 'hls' | 'mp3';

  const lowQuality = defineModel<boolean>('lowQuality', { required: true });
  const useHls = defineModel<boolean>('useHls', { required: true });
  const visualizer = defineModel<boolean>('visualizer', { required: true });

  const { t } = useI18n();
  const { features } = usePlatform();

  const qualityMode = computed<AudioQualityMode>({
    get: () => (lowQuality.value ? 'low' : 'standard'),
    set: value => {
      lowQuality.value = value === 'low';
    },
  });

  const formatMode = computed<AudioFormatMode>({
    get: () => (useHls.value ? 'hls' : 'mp3'),
    set: value => {
      useHls.value = value === 'hls';
    },
  });
</script>

<style lang="scss">
  .settings-audio-tab {
    .audio-group {
      display: grid;
      grid-template-columns: 32px minmax(0, 1fr);
      column-gap: 12px;
      align-items: center;
    }

    .audio-group__icon {
      display: block;
      flex-shrink: 0;
    }

    .audio-group__content {
      min-width: 0;
    }

    .audio-note__body {
      display: grid;
      grid-template-columns: 16px minmax(0, 1fr);
      column-gap: var(--win-space-sm);
      align-items: start;
    }

    .audio-note__icon {
      display: block;
      flex-shrink: 0;
    }

    .audio-note__text {
      min-width: 0;
      line-height: 15px;
    }
  }
</style>

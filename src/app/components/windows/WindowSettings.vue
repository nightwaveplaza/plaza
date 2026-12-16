<template>
  <win-window-body>
    <win-tabs equal-height>
      <!-- Background Tab -->
      <win-tab name="background" :label="t('win.settings.tab_background')">
        <SettingsBackgroundTab />
      </win-tab>

      <!-- Appearance Tab -->
      <win-tab name="appearance" :label="t('win.settings.tab_appearance')">
        <win-stack gap="md">
          <SettingsThemePreview
            :desktop-color="background.color"
            :desktop-image="activeImage?.src"
            :desktop-display="activeWallpaperDisplay"
          />

          <win-group-box :title="t('win.settings.appearance')">
            <win-row gap="sm" align="end">
              <win-field :label="`${t('win.settings.theme')}:`" for-id="theme-select" class="theme-field">
                <win-select id="theme-select" v-model="theme" :options="themeOptions" />
              </win-field>
              <win-field
                :label="`${t('win.settings.taskbar')}:`"
                for-id="taskbar-select"
                class="win-flex-grow"
              >
                <win-select id="taskbar-select" v-model="taskbarPosition" :options="taskbarPositions" />
              </win-field>
            </win-row>
          </win-group-box>
        </win-stack>
      </win-tab>

      <!-- Audio Tab -->
      <win-tab name="audio" :label="t('win.settings.tab_audio')">
        <win-group-box :title="t('win.settings.audio_quality')">
          <win-stack gap="sm">
            <win-checkbox v-model="lowQuality" @update:model-value="qualityChanged">
              {{ t('win.settings.low_quality') }}
            </win-checkbox>
            <win-checkbox v-if="features.hls" v-model="useHls" @update:model-value="qualityChanged">
              HLS
            </win-checkbox>
          </win-stack>
        </win-group-box>
      </win-tab>

      <!-- Language Tab -->
      <win-tab
        name="language"
        :label="t('win.settings.tab_language')"
        @activate="languageTab?.onActivate()"
      >
        <SettingsLanguageTab ref="languageTab" />
      </win-tab>
    </win-tabs>

    <win-actions align="end">
      <win-button primary @click="closeWindow(Win.SETTINGS)">
        {{ t('buttons.close') }}
      </win-button>
    </win-actions>
  </win-window-body>
</template>

<script setup lang="ts">
  import { computed, ref } from 'vue';
  import { useI18n } from 'vue-i18n';
  import type { UiSelectOption } from '@ui/types.ts';
  import SettingsBackgroundTab from '@app/components/settings/SettingsBackgroundTab.vue';
  import SettingsLanguageTab from '@app/components/settings/SettingsLanguageTab.vue';
  import SettingsThemePreview from '@app/components/settings/SettingsThemePreview.vue';
  import { useWindows } from '@app/composables/useWindows.ts';
  import { useWindowDialogs } from '@app/composables/useWindowDialogs.ts';
  import { useAppSettings } from '@app/composables/useAppSettings.ts';
  import { useBackgrounds } from '@app/composables/useBackgrounds.ts';
  import { usePlatform } from '@app/platform/index.ts';
  import { Win } from '@app/types';

  const { t } = useI18n();
  const { closeWindow } = useWindows();
  const { showAlert } = useWindowDialogs();
  const { features } = usePlatform();
  const { theme, taskbarPosition, useHls, lowQuality } = useAppSettings();
  const { background, activeImage, activeWallpaperDisplay } = useBackgrounds();
  const languageTab = ref<InstanceType<typeof SettingsLanguageTab> | null>(null);

  const themeOptions: UiSelectOption<string>[] = [
    { value: 'desert', label: 'Desert' },
    { value: 'lilac', label: 'Lilac' },
    { value: 'contrast', label: 'High Contrast #1' },
    { value: 'contrast_2', label: 'High Contrast #2' },
    { value: 'contrast_w', label: 'High Contrast White' },
    { value: 'rainy', label: 'Rainy Day' },
    { value: 'rose', label: 'Rose' },
    { value: 'slate', label: 'Slate' },
    { value: 'spruce', label: 'Spruce' },
    { value: 'win98', label: 'Windows Standard' },
  ];

  const taskbarPositions = computed<UiSelectOption<string>[]>(() => [
    { value: 'bottom', label: t('win.settings.bottom') },
    { value: 'top', label: t('win.settings.top') },
  ]);

  function qualityChanged(): void {
    showAlert(t('win.settings.quality_changed'), t('messages.saved'), 'info');
  }
</script>

<style lang="scss">
  #window-settings {
    .theme-field {
      flex: 1.4 1 0;
      min-width: 0;
    }
  }
</style>

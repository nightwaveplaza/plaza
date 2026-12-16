<template>
  <win-window-body>
    <form class="win-stack win-gap--md" @submit.prevent="onOk">
      <win-tabs equal-height>
        <!-- Background Tab -->
        <win-tab name="background" :label="t('win.settings.tab_background')">
          <SettingsBackgroundTab :background="bgDraft" />
        </win-tab>

        <!-- Appearance Tab -->
        <win-tab name="appearance" :label="t('win.settings.tab_appearance')">
          <win-stack gap="md">
            <SettingsThemePreview
              :theme="draftTheme"
              :desktop-color="bgDraft.backgroundColor.value"
              :desktop-image="bgDraft.activeImage.value?.src_sm || bgDraft.activeImage.value?.src"
              :desktop-display="bgDraft.activeWallpaperDisplay.value"
            />

            <win-group-box :title="t('win.settings.appearance')">
              <win-row gap="sm" align="end">
                <win-field
                  :label="`${t('win.settings.theme')}:`"
                  for-id="theme-select"
                  class="theme-field"
                >
                  <win-select id="theme-select" v-model="draftTheme" :options="themeOptions" />
                </win-field>
                <win-field
                  :label="`${t('win.settings.taskbar')}:`"
                  for-id="taskbar-select"
                  class="win-flex-grow"
                >
                  <win-select
                    id="taskbar-select"
                    v-model="draftTaskbarPosition"
                    :options="taskbarPositions"
                  />
                </win-field>
              </win-row>
            </win-group-box>
          </win-stack>
        </win-tab>

        <!-- Audio Tab -->
        <win-tab name="audio" :label="t('win.settings.tab_audio')">
          <win-group-box :title="t('win.settings.audio_quality')">
            <win-stack gap="sm">
              <win-checkbox v-model="draftLowQuality">
                {{ t('win.settings.low_quality') }}
              </win-checkbox>
              <win-checkbox v-if="features.hls" v-model="draftUseHls">HLS</win-checkbox>
            </win-stack>
          </win-group-box>
        </win-tab>

        <!-- Language Tab -->
        <win-tab
          name="language"
          :label="t('win.settings.tab_language')"
          @activate="languageTab?.onActivate()"
        >
          <SettingsLanguageTab ref="languageTab" v-model="draftLanguage" />
        </win-tab>
      </win-tabs>

      <win-actions align="end">
        <win-button primary type="submit">
          {{ t('buttons.ok') }}
        </win-button>
        <win-button @click="onCancel">
          {{ t('buttons.cancel') }}
        </win-button>
        <win-button :disabled="!isDirty" @click="onApply">
          {{ t('buttons.apply') }}
        </win-button>
      </win-actions>
    </form>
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
  import { useBackgroundDraft } from '@app/composables/useBackgrounds.ts';
  import { usePlatform } from '@app/platform/index.ts';
  import { Win } from '@app/types';

  const { t } = useI18n();
  const { closeWindow } = useWindows();
  const { showAlert } = useWindowDialogs();
  const { features } = usePlatform();
  const { theme, taskbarPosition, useHls, lowQuality, language } = useAppSettings();
  const bgDraft = useBackgroundDraft();
  const languageTab = ref<InstanceType<typeof SettingsLanguageTab> | null>(null);

  const draftTheme = ref(theme.value);
  const draftTaskbarPosition = ref(taskbarPosition.value);
  const draftLowQuality = ref(lowQuality.value);
  const draftUseHls = ref(useHls.value);
  const draftLanguage = ref(language.value);

  const isDirty = computed(
    () =>
      bgDraft.isDirty.value ||
      draftTheme.value !== theme.value ||
      draftTaskbarPosition.value !== taskbarPosition.value ||
      draftLowQuality.value !== lowQuality.value ||
      draftUseHls.value !== useHls.value ||
      draftLanguage.value !== language.value,
  );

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

  function applyChanges(): void {
    const audioChanged =
      draftLowQuality.value !== lowQuality.value || draftUseHls.value !== useHls.value;

    if (bgDraft.isDirty.value) {
      bgDraft.commit();
    }
    theme.value = draftTheme.value;
    taskbarPosition.value = draftTaskbarPosition.value;
    lowQuality.value = draftLowQuality.value;
    useHls.value = draftUseHls.value;
    language.value = draftLanguage.value;

    if (audioChanged) {
      showAlert(t('win.settings.quality_changed'), t('messages.saved'), 'info');
    }
  }

  function onApply(): void {
    if (!isDirty.value) return;
    applyChanges();
  }

  function onOk(): void {
    if (isDirty.value) {
      applyChanges();
    }
    closeWindow(Win.SETTINGS);
  }

  function onCancel(): void {
    closeWindow(Win.SETTINGS);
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

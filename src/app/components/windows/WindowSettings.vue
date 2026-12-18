<template>
  <win-window-body>
    <form class="win-stack win-gap--md" @submit.prevent="onOk">
      <win-tabs v-model="activeTab" equal-height>
        <win-tab name="background" :label="t('win.settings.tab_background')">
          <SettingsBackgroundTab :background="bgDraft" :active="activeTab === 'background'" />
        </win-tab>

        <win-tab name="appearance" :label="t('win.settings.tab_appearance')">
          <SettingsAppearanceTab
            v-model:theme="draft.theme"
            v-model:taskbar-position="draft.taskbarPosition"
            v-model:show-cover="draft.showCover"
            v-model:compact-player="draft.compactPlayer"
            :desktop-color="bgDraft.backgroundColor.value"
            :desktop-image="
              activeTab === 'appearance' ? bgDraft.previewImageUrl.value : undefined
            "
            :desktop-display="bgDraft.activeWallpaperDisplay.value"
          />
        </win-tab>

        <win-tab name="audio" :label="t('win.settings.tab_audio')">
          <SettingsAudioTab
            v-model:low-quality="draft.lowQuality"
            v-model:use-hls="draft.useHls"
            v-model:visualizer="draft.visualizer"
          />
        </win-tab>

        <win-tab
          name="language"
          :label="t('win.settings.tab_language')"
          @activate="languageTab?.onActivate()"
        >
          <SettingsLanguageTab ref="languageTab" v-model="draft.language" />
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
  import { computed, reactive, ref } from 'vue';
  import { useI18n } from 'vue-i18n';
  import SettingsAppearanceTab from '@app/components/settings/SettingsAppearanceTab.vue';
  import SettingsAudioTab from '@app/components/settings/SettingsAudioTab.vue';
  import SettingsBackgroundTab from '@app/components/settings/SettingsBackgroundTab.vue';
  import SettingsLanguageTab from '@app/components/settings/SettingsLanguageTab.vue';
  import { useWindows } from '@app/composables/useWindows.ts';
  import { useWindowDialogs } from '@app/composables/useWindowDialogs.ts';
  import { useAppSettings } from '@app/composables/useAppSettings.ts';
  import { useBackgroundDraft } from '@app/composables/useBackgrounds.ts';
  import { usePlayerPlayback } from '@app/composables/player/usePlayerPlayback.ts';
  import { PlayerState, Win } from '@app/types';

  const { t } = useI18n();
  const { closeWindow } = useWindows();
  const { showAlert } = useWindowDialogs();
  const {
    theme,
    taskbarPosition,
    useHls,
    lowQuality,
    visualizer,
    showCover,
    compactPlayer,
    language,
  } = useAppSettings();
  const { state: playerState } = usePlayerPlayback();
  const bgDraft = useBackgroundDraft();

  const activeTab = ref<string | null>('background');
  const languageTab = ref<InstanceType<typeof SettingsLanguageTab> | null>(null);

  function getSettingsSnapshot() {
    return {
      theme: theme.value,
      taskbarPosition: taskbarPosition.value,
      lowQuality: lowQuality.value,
      useHls: useHls.value,
      visualizer: visualizer.value,
      showCover: showCover.value,
      compactPlayer: compactPlayer.value,
      language: language.value,
    };
  }

  const committed = ref(getSettingsSnapshot());
  const draft = reactive(getSettingsSnapshot());

  const isDirty = computed(
    () =>
      bgDraft.isDirty.value ||
      draft.theme !== committed.value.theme ||
      draft.taskbarPosition !== committed.value.taskbarPosition ||
      draft.lowQuality !== committed.value.lowQuality ||
      draft.useHls !== committed.value.useHls ||
      draft.visualizer !== committed.value.visualizer ||
      draft.showCover !== committed.value.showCover ||
      draft.compactPlayer !== committed.value.compactPlayer ||
      draft.language !== committed.value.language,
  );

  function applyChanges(): void {
    const audioChanged =
      draft.lowQuality !== committed.value.lowQuality ||
      draft.useHls !== committed.value.useHls ||
      draft.visualizer !== committed.value.visualizer;

    if (bgDraft.isDirty.value) {
      bgDraft.commit();
    }
    if (draft.theme !== committed.value.theme) {
      theme.value = draft.theme;
    }
    if (draft.taskbarPosition !== committed.value.taskbarPosition) {
      taskbarPosition.value = draft.taskbarPosition;
    }
    if (draft.lowQuality !== committed.value.lowQuality) {
      lowQuality.value = draft.lowQuality;
    }
    if (draft.useHls !== committed.value.useHls) {
      useHls.value = draft.useHls;
    }
    if (draft.visualizer !== committed.value.visualizer) {
      visualizer.value = draft.visualizer;
    }
    if (draft.showCover !== committed.value.showCover) {
      showCover.value = draft.showCover;
    }
    if (draft.compactPlayer !== committed.value.compactPlayer) {
      compactPlayer.value = draft.compactPlayer;
    }
    if (draft.language !== committed.value.language) {
      language.value = draft.language;
    }

    committed.value = { ...draft };

    if (audioChanged && playerState.value !== PlayerState.IDLE) {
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

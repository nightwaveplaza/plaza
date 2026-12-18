<template>
  <win-stack gap="md" class="settings-appearance-tab">
    <SettingsThemePreview
      :theme="theme"
      :desktop-color="desktopColor"
      :desktop-image="desktopImage"
      :desktop-display="desktopDisplay"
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

    <win-group-box :title="t('win.settings.player')">
      <win-stack gap="sm">
        <win-checkbox v-model="showCover">
          {{ t('win.settings.player_cover') }}
        </win-checkbox>
        <win-checkbox v-model="compactPlayer">
          {{ t('win.settings.player_compact') }}
        </win-checkbox>
      </win-stack>
    </win-group-box>
  </win-stack>
</template>

<script setup lang="ts">
  import { computed } from 'vue';
  import { useI18n } from 'vue-i18n';
  import type { UiSelectOption } from '@ui/types.ts';
  import SettingsThemePreview from '@app/components/settings/SettingsThemePreview.vue';
  import type { TaskbarPosition } from '@app/composables/useAppSettings.ts';
  import type { WallpaperDisplay } from '@app/types';
  import { THEMES, type ThemeId } from '@app/utils/themes.ts';

  const theme = defineModel<ThemeId>('theme', { required: true });
  const taskbarPosition = defineModel<TaskbarPosition>('taskbarPosition', { required: true });
  const showCover = defineModel<boolean>('showCover', { required: true });
  const compactPlayer = defineModel<boolean>('compactPlayer', { required: true });

  defineProps<{
    desktopColor?: string;
    desktopImage?: string;
    desktopDisplay?: WallpaperDisplay;
  }>();

  const { t } = useI18n();

  const themeOptions: UiSelectOption<ThemeId>[] = THEMES.map(({ id, label }) => ({
    value: id,
    label,
  }));

  const taskbarPositions = computed<UiSelectOption<TaskbarPosition>[]>(() => [
    { value: 'bottom', label: t('win.settings.bottom') },
    { value: 'top', label: t('win.settings.top') },
  ]);
</script>

<style lang="scss">
  .settings-appearance-tab {
    .theme-field {
      flex: 1.4 1 0;
      min-width: 0;
    }
  }
</style>

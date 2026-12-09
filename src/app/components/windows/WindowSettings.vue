<template>
  <win-window-body>
    <!-- Background -->
    <win-group-box :title="t('win.settings.background')">
      <win-stack gap="sm">
        <win-row v-if="isColorMode" wrap gap="xs" class="palette">
          <button
            v-for="color in palette"
            :key="color"
            class="color"
            :style="{ backgroundColor: color }"
            @click="setColorBackground(color)"
          />
          <win-input
            :model-value="background.color"
            class="palette-input"
            @update:model-value="colorSelected"
          />
        </win-row>

        <win-memo v-else>
          <p>
            <b>#{{ background.image?.id }}</b>
          </p>
          <p>
            <b>{{ t('win.settings.source') }}: </b>
            <a v-if="background.image?.source_link !== ''" :href="background.image?.source_link">
              {{ background.image?.source }}
            </a>
          </p>
          <p class="mb-0">
            <b>{{ t('win.settings.author') }}: </b>
            <a v-if="background.image?.author_link !== ''" :href="background.image?.author_link">
              {{ background.image?.author }}
            </a>
          </p>
        </win-memo>

        <win-row gap="xs">
          <win-button class="bg-nav-btn" @click="nextBackground(-1)"> &lt; </win-button>
          <win-button class="bg-nav-btn" @click="nextBackground(1)"> &gt; </win-button>
          <win-button class="win-flex-grow" :active="isRandomMode" @click="setRandomBackground">
            {{ t('win.settings.btn_random') }}
          </win-button>
          <win-button class="win-flex-grow" :active="isColorMode" @click="enableSolidBackground">
            {{ t('win.settings.btn_solid') }}
          </win-button>
        </win-row>

        <i18n-t keypath="win.settings.bg_notice" tag="p" class="mb-0">
          <template #link>
            <a href="mailto:mail@plaza.one">{{ t('win.settings.let_us_know') }}</a>
          </template>
        </i18n-t>
      </win-stack>
    </win-group-box>

    <!-- Appearance Settings -->
    <win-group-box :title="t('win.settings.appearance')">
      <win-row gap="sm" align="end">
        <win-field :label="t('win.settings.theme')" for-id="theme-select" class="theme-field">
          <win-select id="theme-select" v-model="theme" :options="themeOptions" />
        </win-field>
        <win-field :label="t('win.settings.taskbar')" for-id="taskbar-select" class="win-flex-grow">
          <win-select id="taskbar-select" v-model="taskbarPosition" :options="taskbarPositions" />
        </win-field>
      </win-row>
    </win-group-box>

    <!-- App Settings -->
    <win-group-box :title="t('win.settings.application')">
      <win-row gap="md" align="center" class="audio-quality-row">
        <span>{{ t('win.settings.audio_quality') }}:</span>
        <win-stack gap="xs" grow>
          <win-checkbox v-model="lowQuality" @update:model-value="qualityChanged">
            {{ t('win.settings.low_quality') }}
          </win-checkbox>
          <win-checkbox v-if="features.hls" v-model="useHls" @update:model-value="qualityChanged">
            HLS
          </win-checkbox>
        </win-stack>
      </win-row>
    </win-group-box>

    <win-actions align="between">
      <win-button icon="world" @click="openLanguageSettings">
        {{ t('win.settings.language') }}
      </win-button>
      <win-button @click="closeWindow(Win.SETTINGS)">
        {{ t('buttons.close') }}
      </win-button>
    </win-actions>
  </win-window-body>
</template>

<script setup lang="ts">
  import { computed } from 'vue';
  import { useI18n } from 'vue-i18n';
  import type { UiSelectOption } from '@ui/types.ts';
  import { useWindows } from '@app/composables/useWindows.ts';
  import { useWindowDialogs } from '@app/composables/useWindowDialogs.ts';
  import { useAppSettings } from '@app/composables/useAppSettings.ts';
  import { useBackgrounds } from '@app/composables/useBackgrounds.ts';
  import { usePlatform } from '@app/platform/index.ts';
  import { Win } from '@app/types';

  const { t } = useI18n();
  const { openWindow, closeWindow } = useWindows();
  const { showAlert } = useWindowDialogs();
  const { features } = usePlatform();
  const { theme, taskbarPosition, useHls, lowQuality } = useAppSettings();
  const {
    background,
    setColorBackground,
    setRandomBackground,
    nextBackground,
    isRandomMode,
    isColorMode,
  } = useBackgrounds();

  const palette = [
    '#ffffff',
    '#000000',
    '#c0c0c0',
    '#808080',
    '#ff0000',
    '#800000',
    '#ffff00',
    '#808000',
    '#00ff00',
    '#008000',
    '#00ffff',
    '#008080',
    '#0000ff',
    '#000080',
    '#ff00ff',
    '#800080',
  ];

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

  function colorSelected(value: string | number): void {
    setColorBackground(String(value));
  }

  function enableSolidBackground(): void {
    const current = background.value.color;
    setColorBackground(/^#[0-9a-f]{3,8}$/i.test(current) ? current : undefined);
  }

  function openLanguageSettings(): void {
    openWindow(Win.SETTINGS_LANGUAGE);
    closeWindow(Win.SETTINGS);
  }

  function qualityChanged(): void {
    showAlert(t('win.settings.quality_changed'), t('messages.saved'), 'info');
  }
</script>

<style lang="scss">
  #window-settings {
    .bg-nav-btn {
      min-width: 30px;
    }

    .theme-field {
      flex: 1.4 1 0;
      min-width: 0;
    }

    .audio-quality-row {
      column-gap: 14px;
    }

    .palette {
      .color {
        width: 20px;
        height: 20px;
        padding: 0;

        border: 1px solid;
      }

      .palette-input {
        width: 64px;
        height: 20px;
        line-height: 100%;
      }
    }
  }
</style>

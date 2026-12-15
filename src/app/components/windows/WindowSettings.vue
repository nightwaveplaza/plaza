<template>
  <win-window-body>
    <win-tabs equal-height>
      <!-- Background Tab -->
      <win-tab name="background" :label="t('win.settings.tab_background')">
        <win-stack gap="md">
          <SettingsCrtMonitor
            :image-url="background.image?.src"
            :color="background.color"
            :is-color-mode="isColorMode"
          />

          <win-group-box :title="t('win.settings.background')">
            <win-stack gap="sm">
              <win-row gap="xs">
                <win-button
                  compact
                  class="bg-nav-btn"
                  icon="left_arrow"
                  aria-label="Previous background"
                  @click="nextBackground(-1)"
                />
                <win-button
                  compact
                  class="bg-nav-btn"
                  icon="right_arrow"
                  aria-label="Next background"
                  @click="nextBackground(1)"
                />
                <win-button class="win-flex-grow" :active="isRandomMode" @click="setRandomBackground">
                  {{ t('win.settings.btn_random') }}
                </win-button>
                <win-button
                  class="win-flex-grow"
                  :active="isColorMode"
                  @click="enableSolidBackground"
                >
                  {{ t('win.settings.btn_solid') }}
                </win-button>
              </win-row>

              <win-stack v-if="isColorMode" gap="sm" class="palette">
                <div class="palette-grid">
                  <button
                    v-for="color in palette"
                    :key="color"
                    type="button"
                    class="color"
                    :class="{ 'is-selected': isSelectedColor(color) }"
                    :style="{ backgroundColor: color }"
                    :aria-label="color"
                    @click="setColorBackground(color)"
                  />
                </div>
                <win-input
                  :model-value="background.color"
                  class="palette-input"
                  @update:model-value="colorSelected"
                />
              </win-stack>

              <template v-else>
                <win-memo>
                  <p>
                    <b>#{{ background.image?.id }}</b>
                  </p>
                  <p>
                    <b>{{ t('win.settings.source') }}: </b>
                    <a
                      v-if="background.image?.source_link"
                      :href="background.image.source_link"
                      target="_blank"
                    >
                      {{ background.image.source }}
                    </a>
                    <span v-else>{{ background.image?.source }}</span>
                  </p>
                  <p>
                    <b>{{ t('win.settings.author') }}: </b>
                    <a
                      v-if="background.image?.author_link"
                      :href="background.image.author_link"
                      target="_blank"
                    >
                      {{ background.image.author }}
                    </a>
                    <span v-else>{{ background.image?.author }}</span>
                  </p>
                </win-memo>

                <i18n-t keypath="win.settings.bg_notice" tag="p">
                  <template #link>
                    <a href="mailto:mail@plaza.one">{{ t('win.settings.let_us_know') }}</a>
                  </template>
                </i18n-t>
              </template>
            </win-stack>
          </win-group-box>
        </win-stack>
      </win-tab>

      <!-- Appearance Tab -->
      <win-tab name="appearance" :label="t('win.settings.tab_appearance')">
        <win-stack gap="md">
          <SettingsThemePreview
            :desktop-color="isColorMode ? background.color : undefined"
            :desktop-image="!isColorMode ? background.image?.src : undefined"
          />

          <win-group-box :title="t('win.settings.appearance')">
            <win-row gap="sm" align="end">
              <win-field :label="t('win.settings.theme')" for-id="theme-select" class="theme-field">
                <win-select id="theme-select" v-model="theme" :options="themeOptions" />
              </win-field>
              <win-field
                :label="t('win.settings.taskbar')"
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
    </win-tabs>

    <win-actions align="between">
      <win-button icon="world" @click="openLanguageSettings">
        {{ t('win.settings.language') }}
      </win-button>
      <win-button primary @click="closeWindow(Win.SETTINGS)">
        {{ t('buttons.close') }}
      </win-button>
    </win-actions>
  </win-window-body>
</template>

<script setup lang="ts">
  import { computed } from 'vue';
  import { useI18n } from 'vue-i18n';
  import type { UiSelectOption } from '@ui/types.ts';
  import SettingsCrtMonitor from '@app/components/settings/SettingsCrtMonitor.vue';
  import SettingsThemePreview from '@app/components/settings/SettingsThemePreview.vue';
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

  // 16 VGA colors + 4 Windows 95/98 standard system colors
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
    '#fffbf0',
    '#a6caf0',
    '#c0dcc0',
    '#a0a0a4',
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

  function isSelectedColor(color: string): boolean {
    return background.value.color.toLowerCase() === color.toLowerCase();
  }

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
  @import '@ui/styles/mixins';

  #window-settings {
    .bg-nav-btn {
      min-width: 30px;
    }

    .theme-field {
      flex: 1.4 1 0;
      min-width: 0;
    }

    .palette {
      .palette-grid {
        display: grid;
        grid-template-columns: repeat(10, 20px);
        gap: var(--win-space-xs);

        @media (max-width: 360px) {
          grid-template-columns: repeat(8, 20px);
        }
      }

      .color {
        @include d3-content;

        width: 20px;
        height: 20px;
        padding: 0;
        cursor: pointer;

        &.is-selected {
          outline: 1px dotted var(--color);
          outline-offset: 1px;
        }
      }

      .palette-input {
        width: 68px;
        height: 20px;
        line-height: 14px;
      }
    }
  }
</style>

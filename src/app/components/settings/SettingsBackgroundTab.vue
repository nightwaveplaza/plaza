<template>
  <win-stack gap="md" class="settings-bg-tab">
    <SettingsCrtMonitor
      :image-url="activeImage?.src_sm || activeImage?.src"
      :color="backgroundColor"
      :display="activeWallpaperDisplay"
    />

    <div class="bg-columns">
      <win-group-box :title="t('win.settings.bg_mode')" padding="sm" class="bg-mode-box">
        <win-stack
          gap="sm"
          role="radiogroup"
          :aria-label="t('win.settings.bg_mode')"
          class="bg-mode-list"
        >
          <win-radio
            name="bg-mode"
            :model-value="backgroundType"
            :value="BackgroundType.ANIMATION"
            @update:model-value="onModeChange"
          >
            {{ t('win.settings.bg_mode_animation') }}
          </win-radio>
          <win-radio
            name="bg-mode"
            :model-value="backgroundType"
            :value="BackgroundType.IMAGE"
            @update:model-value="onModeChange"
          >
            {{ t('win.settings.bg_mode_image') }}
          </win-radio>
          <win-radio
            name="bg-mode"
            :model-value="backgroundType"
            :value="BackgroundType.COLOR"
            @update:model-value="onModeChange"
          >
            {{ t('win.settings.bg_mode_color') }}
          </win-radio>
        </win-stack>
      </win-group-box>

      <win-group-box :title="activeModeTitle" padding="sm" class="bg-content-box">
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

          <win-row gap="sm" align="center" class="palette-controls">
            <button
              type="button"
              class="palette-preview"
              :style="{ backgroundColor: normalizedColor }"
              aria-label="Pick custom color"
              @click="openNativeColorPicker"
            />
            <win-input
              v-model="colorDraft"
              :block="false"
              class="palette-input"
              maxlength="7"
              aria-label="Hex color"
              @blur="syncColorDraft"
            />
            <input
              ref="nativeColorInput"
              type="color"
              class="palette-native-input"
              :value="normalizedHex6"
              tabindex="-1"
              aria-hidden="true"
              @input="onNativeColorInput"
            />
          </win-row>
        </win-stack>

        <win-stack v-else gap="sm">
          <win-row v-if="isAnimationMode" gap="xs">
            <win-button
              compact
              class="bg-nav-btn"
              icon="left_arrow"
              aria-label="Previous background"
              :disabled="activeList.length === 0"
              @click="stepBackground(-1)"
            />
            <win-button
              compact
              class="bg-nav-btn"
              icon="right_arrow"
              aria-label="Next background"
              :disabled="activeList.length === 0"
              @click="stepBackground(1)"
            />
            <win-button
              class="win-flex-grow"
              :active="isRandomMode"
              :disabled="activeList.length === 0"
              @click="setRandomBackground()"
            >
              {{ t('win.settings.btn_random') }}
            </win-button>
          </win-row>

          <win-select
            id="bg-item-select"
            :model-value="selectedOptionValue"
            :options="selectOptions"
            :disabled="activeList.length === 0"
            :aria-label="t('win.settings.bg_list_label')"
            @update:model-value="onOptionSelect"
          />

          <win-row
            v-if="isImageMode"
            gap="sm"
            align="center"
            wrap
            role="radiogroup"
            :aria-label="t('win.settings.bg_display')"
            class="bg-display-row"
          >
            <span class="bg-display-label">{{ t('win.settings.bg_display') }}:</span>
            <win-row gap="md" align="center">
              <win-radio
                name="bg-display"
                :model-value="wallpaperDisplay"
                :value="WallpaperDisplay.TILE"
                :disabled="activeList.length === 0"
                @update:model-value="onDisplayChange"
              >
                {{ t('win.settings.bg_display_tile') }}
              </win-radio>
              <win-radio
                name="bg-display"
                :model-value="wallpaperDisplay"
                :value="WallpaperDisplay.STRETCH"
                :disabled="activeList.length === 0"
                @update:model-value="onDisplayChange"
              >
                {{ t('win.settings.bg_display_stretch') }}
              </win-radio>
            </win-row>
          </win-row>

          <div v-if="hasImageCredits && activeImage" class="bg-info is-selectable">
            <div class="bg-info__row">
              <b>{{ t('win.settings.source') }}: </b>
              <a v-if="activeImage.source_link" :href="activeImage.source_link" target="_blank">
                {{ activeImage.source }}
              </a>
              <span v-else>{{ activeImage.source }}</span>
            </div>
            <div class="bg-info__row">
              <b>{{ t('win.settings.author') }}: </b>
              <template v-if="hasAuthor">
                <a v-if="activeImage.author_link" :href="activeImage.author_link" target="_blank">
                  {{ activeImage.author }}
                </a>
                <span v-else>{{ activeImage.author }}</span>
              </template>
              <a v-else href="mailto:mail@plaza.one">{{ t('win.settings.let_us_know') }}</a>
            </div>
          </div>
        </win-stack>
      </win-group-box>
    </div>
  </win-stack>
</template>

<script setup lang="ts">
  import { computed, ref, watch } from 'vue';
  import { useI18n } from 'vue-i18n';
  import type { UiSelectOption } from '@ui/types.ts';
  import SettingsCrtMonitor from '@app/components/settings/SettingsCrtMonitor.vue';
  import type { BackgroundController } from '@app/composables/useBackgrounds.ts';
  import { BackgroundType, type BackgroundImage, WallpaperDisplay } from '@app/types';

  const props = defineProps<{
    background: BackgroundController;
  }>();

  const RANDOM_OPTION = 'random';
  const DEFAULT_COLOR = '#008080';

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

  const { t } = useI18n();
  const {
    backgroundColor,
    backgroundType,
    wallpaperDisplay,
    activeList,
    activeImage,
    activeWallpaperDisplay,
    isLoadingBackgrounds,
    isAnimationMode,
    isImageMode,
    isColorMode,
    isRandomMode,
    setBackgroundType,
    setWallpaperDisplay,
    selectBackground,
    stepBackground,
    setRandomBackground,
    setColorBackground,
  } = props.background;

  const nativeColorInput = ref<HTMLInputElement | null>(null);

  function normalizeHex(raw: string): string | null {
    const trimmed = raw.trim();
    const withHash = trimmed.startsWith('#') ? trimmed : `#${trimmed}`;
    if (/^#[0-9a-f]{3}$/i.test(withHash) || /^#[0-9a-f]{6}$/i.test(withHash)) {
      return withHash.toLowerCase();
    }
    return null;
  }

  const normalizedColor = computed(() => normalizeHex(backgroundColor.value) ?? DEFAULT_COLOR);

  const normalizedHex6 = computed(() => {
    const hex = normalizedColor.value;
    if (hex.length === 4) {
      return `#${hex[1]}${hex[1]}${hex[2]}${hex[2]}${hex[3]}${hex[3]}`;
    }
    return hex;
  });

  const colorDraft = ref(normalizedColor.value);

  watch(colorDraft, value => {
    const valid = normalizeHex(value);
    if (valid && valid !== backgroundColor.value.toLowerCase()) {
      setColorBackground(valid);
    }
  });

  watch(backgroundColor, value => {
    const valid = normalizeHex(value);
    if (valid && valid !== colorDraft.value.toLowerCase()) {
      colorDraft.value = valid;
    }
  });

  function syncColorDraft(): void {
    colorDraft.value = normalizedColor.value;
  }

  const activeModeTitle = computed(() => {
    if (isColorMode.value) return t('win.settings.bg_mode_color');
    if (isImageMode.value) return t('win.settings.bg_mode_image');
    return t('win.settings.bg_mode_animation');
  });

  function formatBackgroundLabel(bg: BackgroundImage): string {
    if (bg.title?.trim()) {
      return bg.title.trim();
    }

    const source = bg.source?.trim();
    if (source && source.toLowerCase() !== 'unknown') {
      return `#${bg.id} — ${source}`;
    }

    return `#${bg.id}`;
  }

  const selectOptions = computed<UiSelectOption<string>[]>(() => {
    if (activeList.value.length === 0) {
      return [
        {
          value: '',
          label:
            isLoadingBackgrounds.value && isAnimationMode.value
              ? t('loading')
              : t('win.settings.bg_pictures_empty'),
        },
      ];
    }
    return [
      { value: RANDOM_OPTION, label: t('win.settings.bg_random') },
      ...activeList.value.map(bg => ({
        value: String(bg.id),
        label: formatBackgroundLabel(bg),
      })),
    ];
  });

  const selectedOptionValue = computed<string>(() => {
    if (activeList.value.length === 0) return '';
    if (isRandomMode.value) return RANDOM_OPTION;
    return activeImage.value ? String(activeImage.value.id) : '';
  });

  const hasAuthor = computed(() => {
    const author = activeImage.value?.author?.trim();
    return Boolean(author && author.toLowerCase() !== 'unknown');
  });

  const hasImageCredits = computed(() =>
    Boolean(
      activeImage.value &&
        (isAnimationMode.value || activeImage.value.source || activeImage.value.author),
    ),
  );

  function onModeChange(value: BackgroundType | undefined): void {
    if (!value) return;
    setBackgroundType(value);
  }

  function onDisplayChange(value: WallpaperDisplay | undefined): void {
    if (!value) return;
    setWallpaperDisplay(value);
  }

  function onOptionSelect(value: string | undefined): void {
    if (!value) return;
    if (value === RANDOM_OPTION) {
      setRandomBackground();
    } else {
      selectBackground(Number(value));
    }
  }

  function isSelectedColor(color: string): boolean {
    return normalizedColor.value === color.toLowerCase();
  }

  function openNativeColorPicker(): void {
    nativeColorInput.value?.click();
  }

  function onNativeColorInput(event: Event): void {
    const target = event.target as HTMLInputElement;
    if (target.value) {
      setColorBackground(target.value);
    }
  }
</script>

<style lang="scss">
  @import '@ui/styles/mixins';

  .settings-bg-tab {
    .bg-columns {
      display: flex;
      align-items: stretch;
      gap: var(--win-space-md);

      @media (max-width: 460px) {
        flex-direction: column;
        gap: var(--win-space-sm);
      }
    }

    .bg-mode-box,
    .bg-content-box {
      display: flex;
      flex-direction: column;

      > .win-group-box__body {
        flex: 1 1 auto;
      }
    }

    .bg-mode-box {
      flex: 0 0 auto;
      white-space: nowrap;
    }

    .bg-mode-list {
      @media (max-width: 460px) {
        flex-direction: row;
        flex-wrap: wrap;
        gap: var(--win-space-md);
        row-gap: var(--win-space-xs);
      }
    }

    .bg-content-box {
      flex: 1 1 auto;
      min-width: 0;

      > .win-group-box__body {
        min-height: 118px;

        @media (max-width: 460px) {
          min-height: 0;
        }
      }
    }

    .bg-nav-btn {
      min-width: 30px;
    }

    .bg-display-row {
      row-gap: var(--win-space-xs);
    }

    .bg-display-label {
      line-height: 14px;
    }

    .bg-info__row {
      line-height: 15px;
      overflow-wrap: anywhere;

      & + .bg-info__row {
        margin-top: 2px;
      }
    }

    .palette {
      .palette-grid {
        display: grid;
        grid-template-columns: repeat(7, minmax(0, 20px));
        gap: var(--win-space-xs);

        @media (max-width: 460px) {
          grid-template-columns: repeat(10, 20px);
        }

        @media (max-width: 360px) {
          grid-template-columns: repeat(8, 20px);
        }
      }

      .color {
        @include d3-content;

        width: 100%;
        max-width: 20px;
        height: auto;
        aspect-ratio: 1;
        padding: 0;
        line-height: 0;
        cursor: pointer;

        &.is-selected {
          outline: 1px dotted var(--color);
          outline-offset: 1px;
        }
      }

      .palette-controls {
        position: relative;
      }

      .palette-preview {
        @include d3-content;

        width: 21px;
        height: 21px;
        padding: 0;
        flex-shrink: 0;
        cursor: pointer;
      }

      .palette-input {
        width: 72px;
      }

      .palette-native-input {
        position: absolute;
        opacity: 0;
        width: 0;
        height: 0;
        padding: 0;
        border: 0;
        box-shadow: none;
        pointer-events: none;
      }
    }
  }
</style>

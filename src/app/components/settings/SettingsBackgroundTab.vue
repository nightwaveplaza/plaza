<template>
  <win-stack gap="md" class="settings-bg-tab">
    <SettingsCrtMonitor
      :image-url="active ? background.previewImageUrl.value : undefined"
      :color="background.backgroundColor.value"
      :display="background.activeWallpaperDisplay.value"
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
            :model-value="background.backgroundType.value"
            :value="BackgroundType.ANIMATION"
            @update:model-value="onModeChange"
          >
            {{ t('win.settings.bg_mode_animation') }}
          </win-radio>
          <win-radio
            name="bg-mode"
            :model-value="background.backgroundType.value"
            :value="BackgroundType.IMAGE"
            @update:model-value="onModeChange"
          >
            {{ t('win.settings.bg_mode_image') }}
          </win-radio>
          <win-radio
            name="bg-mode"
            :model-value="background.backgroundType.value"
            :value="BackgroundType.COLOR"
            @update:model-value="onModeChange"
          >
            {{ t('win.settings.bg_mode_color') }}
          </win-radio>
        </win-stack>
      </win-group-box>

      <win-group-box :title="activeModeTitle" padding="sm" class="bg-content-box">
        <SettingsColorPicker
          v-if="background.isColorMode.value"
          :model-value="background.backgroundColor.value"
          @update:model-value="background.setColorBackground"
        />

        <win-stack v-else gap="sm">
          <win-row v-if="background.isAnimationMode.value" gap="xs">
            <win-button
              compact
              class="bg-nav-btn"
              icon="left_arrow"
              aria-label="Previous background"
              :disabled="background.activeList.value.length === 0"
              @click="background.stepBackground(-1)"
            />
            <win-button
              compact
              class="bg-nav-btn"
              icon="right_arrow"
              aria-label="Next background"
              :disabled="background.activeList.value.length === 0"
              @click="background.stepBackground(1)"
            />
            <win-button
              class="win-flex-grow"
              :active="background.isRandomMode.value"
              :disabled="background.activeList.value.length === 0"
              @click="background.setRandomBackground()"
            >
              {{ t('win.settings.btn_random') }}
            </win-button>
          </win-row>

          <win-select
            id="bg-item-select"
            :model-value="selectedOptionValue"
            :options="selectOptions"
            :disabled="background.activeList.value.length === 0"
            aria-label="Select a background"
            @update:model-value="onOptionSelect"
          />

          <win-row
            v-if="background.isImageMode.value"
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
                :model-value="background.wallpaperDisplay.value"
                :value="WallpaperDisplay.TILE"
                :disabled="background.activeList.value.length === 0"
                @update:model-value="onDisplayChange"
              >
                {{ t('win.settings.bg_display_tile') }}
              </win-radio>
              <win-radio
                name="bg-display"
                :model-value="background.wallpaperDisplay.value"
                :value="WallpaperDisplay.STRETCH"
                :disabled="background.activeList.value.length === 0"
                @update:model-value="onDisplayChange"
              >
                {{ t('win.settings.bg_display_stretch') }}
              </win-radio>
            </win-row>
          </win-row>

          <win-memo v-if="hasImageCredits && activeImage" class="bg-info">
            <div v-if="background.isAnimationMode.value || hasSource" class="bg-info__row">
              <b>{{ t('win.settings.source') }}: </b>
              <a
                v-if="hasSource && activeImage.source_link"
                :href="activeImage.source_link"
                target="_blank"
                rel="noopener noreferrer"
              >
                {{ activeImage.source }}
              </a>
              <span v-else-if="hasSource">{{ activeImage.source }}</span>
            </div>
            <div class="bg-info__row">
              <b>{{ t('win.settings.author') }}: </b>
              <template v-if="hasAuthor">
                <a
                  v-if="activeImage.author_link"
                  :href="activeImage.author_link"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {{ activeImage.author }}
                </a>
                <span v-else>{{ activeImage.author }}</span>
              </template>
              <a v-else href="mailto:mail@plaza.one" class="bg-info__let-us-know">{{
                t('win.settings.let_us_know')
              }}</a>
            </div>
          </win-memo>
        </win-stack>
      </win-group-box>
    </div>
  </win-stack>
</template>

<script setup lang="ts">
  import { computed } from 'vue';
  import { useI18n } from 'vue-i18n';
  import type { UiSelectOption } from '@ui/types.ts';
  import SettingsColorPicker from '@app/components/settings/SettingsColorPicker.vue';
  import SettingsCrtMonitor from '@app/components/settings/SettingsCrtMonitor.vue';
  import type { BackgroundDraft } from '@app/composables/useBackgrounds.ts';
  import { BackgroundType, type BackgroundImage, WallpaperDisplay } from '@app/types';

  const props = withDefaults(
    defineProps<{
      background: BackgroundDraft;
      active?: boolean;
    }>(),
    {
      active: true,
    },
  );

  const RANDOM_OPTION = 'random';

  const { t } = useI18n();
  const activeImage = computed(() => props.background.activeImage.value);

  const activeModeTitle = computed(() => {
    if (props.background.isColorMode.value) return t('win.settings.bg_mode_color');
    if (props.background.isImageMode.value) return t('win.settings.bg_mode_image');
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
    const list = props.background.activeList.value;
    if (list.length === 0) {
      return [{ value: '', label: t('loading') }];
    }

    const options = list.map(bg => ({
      value: String(bg.id),
      label: formatBackgroundLabel(bg),
    }));

    return props.background.isImageMode.value
      ? [{ value: RANDOM_OPTION, label: `(${t('win.settings.btn_random')})` }, ...options]
      : options;
  });

  const selectedOptionValue = computed<string>(() => {
    if (props.background.activeList.value.length === 0) return '';
    if (props.background.isImageMode.value && props.background.isRandomMode.value) {
      return RANDOM_OPTION;
    }
    return activeImage.value ? String(activeImage.value.id) : '';
  });

  const hasSource = computed(() => {
    const source = activeImage.value?.source?.trim();
    return Boolean(source && source.toLowerCase() !== 'unknown');
  });

  const hasAuthor = computed(() => {
    const author = activeImage.value?.author?.trim();
    return Boolean(author && author.toLowerCase() !== 'unknown');
  });

  const hasImageCredits = computed(() =>
    Boolean(
      activeImage.value &&
        (props.background.isAnimationMode.value || hasSource.value || hasAuthor.value),
    ),
  );

  function onModeChange(value: BackgroundType | undefined): void {
    if (!value) return;
    props.background.setBackgroundType(value);
  }

  function onDisplayChange(value: WallpaperDisplay | undefined): void {
    if (!value) return;
    props.background.setWallpaperDisplay(value);
  }

  function onOptionSelect(value: string | undefined): void {
    if (!value) return;
    if (value === RANDOM_OPTION) {
      props.background.setRandomBackground();
    } else {
      props.background.selectBackground(Number(value));
    }
  }
</script>

<style lang="scss">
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
        min-height: 122px;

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

    .bg-info__let-us-know {
      font-style: italic;
    }
  }
</style>

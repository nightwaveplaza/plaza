<template>
  <div class="theme-preview" aria-hidden="true">
    <div class="theme-preview__canvas" :data-theme="themeName" :style="desktopStyle">
      <div class="theme-preview__win theme-preview__win--inactive">
        <div class="theme-preview__header theme-preview__header--inactive">
          <span class="theme-preview__title">Inactive Window</span>
          <span class="theme-preview__btns">
            <span class="theme-preview__btn theme-preview__btn--close" />
          </span>
        </div>
      </div>

      <div class="theme-preview__win theme-preview__win--active">
        <div class="theme-preview__header">
          <span class="theme-preview__title">Active Window</span>
          <span class="theme-preview__btns">
            <span class="theme-preview__btn theme-preview__btn--min" />
            <span class="theme-preview__btn theme-preview__btn--max" />
            <span class="theme-preview__btn theme-preview__btn--close" />
          </span>
        </div>

        <div class="theme-preview__menu">
          <span>Normal</span>
          <span class="theme-preview__menu--disabled">Disabled</span>
          <span class="theme-preview__menu--selected">Selected</span>
        </div>

        <div class="theme-preview__client">Window Text</div>
      </div>

      <div class="theme-preview__win theme-preview__msgbox">
        <div class="theme-preview__header">
          <span class="theme-preview__title">Message Box</span>
          <span class="theme-preview__btns">
            <span class="theme-preview__btn theme-preview__btn--close" />
          </span>
        </div>

        <div class="theme-preview__msgbox-body">
          <div class="theme-preview__msgbox-text">Message Text</div>
          <div class="theme-preview__ok">OK</div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { computed } from 'vue';
  import { WallpaperDisplay } from '@app/types';
  import { buildBackgroundStyle } from '@app/utils/helpers.ts';
  import { getThemeAttr, type ThemeId } from '@app/utils/themes.ts';

  const props = defineProps<{
    theme?: ThemeId;
    desktopColor?: string;
    desktopImage?: string;
    desktopDisplay?: WallpaperDisplay;
  }>();

  const themeName = computed(() => (props.theme ? getThemeAttr(props.theme) : undefined));

  const desktopStyle = computed(() =>
    buildBackgroundStyle(props.desktopColor, props.desktopImage, props.desktopDisplay),
  );
</script>

<style lang="scss">
  @import '@ui/styles/mixins';

  .theme-preview {
    @include d3-content;

    height: 136px;
    padding: 2px;
    overflow: hidden;
    pointer-events: none;
    user-select: none;

    &__canvas {
      position: relative;
      width: 100%;
      height: 100%;
      overflow: hidden;
      background-size: cover;
      background-position: center;
      background-repeat: no-repeat;
    }

    &__win {
      @include d3-window;

      position: absolute;
      padding: 3px;
      image-rendering: auto;
    }

    &__win--inactive {
      top: 8px;
      left: 10px;
      right: 52px;
      height: 54px;
    }

    &__win--active {
      top: 29px;
      left: 20px;
      right: 20px;
      bottom: 12px;
      display: flex;
      flex-direction: column;
    }

    &__header {
      display: flex;
      align-items: center;
      height: 16px;
      padding: 1px 2px;
      font-weight: bold;
      font-size: 11px;
      line-height: 14px;
      color: var(--window-header-color);
      background: var(--window-header-gradient);

      &--inactive {
        color: var(--window-header-color-inactive);
        background: var(--window-header-gradient-inactive);
      }
    }

    &__title {
      flex: 1 1 auto;
      min-width: 0;
      overflow: hidden;
      white-space: nowrap;
      text-overflow: ellipsis;
    }

    &__btns {
      display: flex;
      align-items: center;
      gap: 0;
      margin-left: 4px;
      flex-shrink: 0;
    }

    &__btn {
      @include d3-object;

      display: block;
      width: 14px;
      height: 12px;
      background-repeat: no-repeat;
      background-position: center;
      background-size: 10px 8px;

      &--close {
        margin-left: 2px;
        background-image: var(--window-header-button-close);
      }

      &--min {
        background-image: var(--window-header-button-min);
      }

      &--max {
        background-image: var(--window-header-button-max);
      }
    }

    &__menu {
      display: flex;
      align-items: center;
      gap: 2px;
      padding: 1px 2px;
      color: var(--color);
      line-height: 14px;

      span {
        padding: 1px 5px;
      }

      &--disabled {
        color: var(--color-disabled);
        text-shadow: 1px 1px 0 var(--color-disabled-shadow);
      }

      &--selected {
        color: var(--color-selected);
        background-color: var(--bg-selected);
      }
    }

    &__client {
      @include d3-content;

      flex: 1 1 auto;
      padding: 4px 6px;
      color: var(--color);
      line-height: 14px;
    }

    &__msgbox {
      right: 10px;
      bottom: 8px;
      width: 124px;
    }

    &__msgbox-body {
      padding: 6px 8px;
      text-align: center;
      color: var(--color);
    }

    &__msgbox-text {
      margin-bottom: 6px;
      line-height: 14px;
    }

    &__ok {
      @include d3-object;

      display: inline-block;
      min-width: 54px;
      padding: 2px 8px;
      line-height: 14px;
      text-align: center;
      color: var(--color);
    }
  }
</style>

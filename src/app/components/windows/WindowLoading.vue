<template>
  <win-window-body>
    <div class="loading-layout">
      <win-sprite
        :src="dialupSpriteUrl"
        :src2x="dialupSprite2xUrl"
        :frame-width="32"
        :frame-height="32"
        :frames="6"
        :frame-duration="200"
        aria-hidden="true"
      />

      <win-stack gap="xs" grow class="loading-status">
        <p class="loading-status__text">
          {{ t('win.loading.status') }}
        </p>
        <win-loading-bar />
        <p class="loading-status__version">
          {{ t('win.about.version') }}: {{ hostVersion ? `${hostVersion} / ` : '' }}{{ version }}
        </p>
      </win-stack>
    </div>
  </win-window-body>
</template>

<script setup lang="ts">
  import { useI18n } from 'vue-i18n';
  import { usePlatform } from '@app/platform/index.ts';
  import dialupSpriteUrl from '@app/assets/img/dialup-connecting.png';
  import dialupSprite2xUrl from '@app/assets/img/dialup-connecting@2x.png';

  const { t } = useI18n();
  const { hostVersion } = usePlatform();
  const version = __APP_VERSION__ ?? 'n/a';
</script>

<style lang="scss">
  #window-loading {
    .loading-layout {
      display: flex;
      align-items: flex-start;
    }

    .loading-status {
      margin-left: 12px;
      min-width: 0;

      &__text {
        line-height: 1.25;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      &__version {
        font-size: 0.875em;
        line-height: 1.25;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        color: var(--color-disabled);
        text-shadow: 1px 1px 0 var(--window-shadow-light);
      }
    }
  }
</style>

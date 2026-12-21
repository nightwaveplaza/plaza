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
        <win-row gap="sm" justify="between" class="loading-status__header">
          <p class="loading-status__text">
            {{ t('win.loading.status') }}
          </p>
          <p class="loading-status__version">
            v. {{ hostVersion ? `${hostVersion} / ` : '' }}{{ version }}
          </p>
        </win-row>
        <win-loading-bar />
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
      align-items: center;
    }

    .loading-status {
      margin-left: 12px;
      min-width: 0;

      &__header {
        align-items: baseline;
      }

      &__text {
        min-width: 0;
        line-height: 13px;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      &__version {
        flex-shrink: 0;
        font-size: 9px;
        line-height: 11px;
        white-space: nowrap;
        color: var(--color-disabled);
        text-shadow: 1px 1px 0 var(--color-disabled-shadow);
      }
    }
  }
</style>

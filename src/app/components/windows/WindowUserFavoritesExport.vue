<template>
  <win-window-body>
    <div class="export-content">
      <img :src="msgInfoIcon" width="32" height="32" class="export-icon" alt="" draggable="false" />
      <p class="export-text is-selectable">
        {{ t('win.user_favorites_export.success') }}
      </p>
    </div>

    <win-actions align="center">
      <a
        ref="downloadLink"
        :href="params?.link"
        target="_blank"
        rel="noopener noreferrer"
        class="win-button win-button--primary"
      >
        {{ t('win.user_favorites_export.btn_download') }}
      </a>
      <win-button @click="closeWindow(Win.USER_FAVORITES_EXPORT)">
        {{ t('buttons.close') }}
      </win-button>
    </win-actions>
  </win-window-body>
</template>

<script setup lang="ts">
  import { computed, nextTick, onMounted, ref } from 'vue';
  import { useI18n } from 'vue-i18n';
  import { type FavoritesExportWindowParams, Win } from '@app/types';
  import { useWindows } from '@app/composables/useWindows.ts';
  import msgInfoIcon from '@app/assets/img/msg_info.png';

  const { t } = useI18n();
  const { openedWindows, closeWindow } = useWindows();
  const downloadLink = ref<HTMLAnchorElement | null>(null);

  const params = computed(
    () => openedWindows.value[Win.USER_FAVORITES_EXPORT]?.params as FavoritesExportWindowParams,
  );

  onMounted(() => {
    nextTick(() => {
      downloadLink.value?.focus();
    });
  });
</script>

<style lang="scss">
  #window-user-favorites-export {
    .export-content {
      display: grid;
      grid-template-columns: 32px minmax(0, 1fr);
      align-items: center;
      column-gap: 12px;
    }

    .export-icon {
      display: block;
      width: 32px;
      height: 32px;
    }

    .export-text {
      min-width: 0;
      line-height: 14px;
      overflow-wrap: break-word;
    }

    a.win-button {
      color: var(--color);
      text-decoration: none;

      &:link,
      &:hover,
      &:active,
      &:visited,
      &:focus:not(:focus-visible) {
        color: var(--color);
        text-decoration: none;
      }

      &:active {
        box-shadow:
          inset 0 0 0 var(--ui-px, 1px) var(--button-border-active),
          inset 0 0 0 calc(2 * var(--ui-px, 1px)) var(--button-shadow-dark);
      }
    }
  }
</style>

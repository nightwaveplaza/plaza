<template>
  <win-window-body>
    <div class="alert-content">
      <img :src="iconSrc" width="32" height="32" class="alert-icon" alt="" draggable="false" />
      <p class="alert-text is-selectable" v-html="params.text" />
    </div>

    <win-actions align="center">
      <a
        v-if="params.link"
        ref="downloadLink"
        :href="params.link.href"
        target="_blank"
        rel="noopener noreferrer"
        class="win-button win-button--primary"
      >
        {{ params.link.label }}
      </a>
      <win-button ref="okButton" :primary="!params.link" @click="closeWindow(winId!)">
        {{ params.link ? t('buttons.close') : t('buttons.ok') }}
      </win-button>
    </win-actions>
  </win-window-body>
</template>

<script setup lang="ts">
  import { useI18n } from 'vue-i18n';
  import { computed, inject, nextTick, onMounted, type Ref, ref } from 'vue';
  import type WinButton from '@ui/components/forms/WinButton.vue';
  import type { AlertWindowParams } from '@app/types';
  import { useWindows } from '@app/composables/useWindows.ts';
  import msgInfoIcon from '@app/assets/img/msg_info.png';
  import msgWarningIcon from '@app/assets/img/msg_warning.png';

  const { t } = useI18n();

  const { openedWindows, closeWindow } = useWindows();
  const winId: Ref<string> | undefined = inject('windowId');
  const okButton = ref<InstanceType<typeof WinButton> | null>(null);
  const downloadLink = ref<HTMLAnchorElement | null>(null);

  const params = computed(() => openedWindows.value[winId!.value]?.params as AlertWindowParams);
  const iconSrc = computed(() => (params.value.type === 'info' ? msgInfoIcon : msgWarningIcon));

  onMounted(() => {
    nextTick(() => {
      if (params.value.link) {
        downloadLink.value?.focus();
      } else {
        okButton.value?.focus();
      }
    });
  });
</script>

<style lang="scss">
  .window-alert {
    .alert-content {
      display: grid;
      grid-template-columns: 32px minmax(0, 1fr);
      align-items: center;
      column-gap: 12px;
    }

    .alert-icon {
      display: block;
      width: 32px;
      height: 32px;
    }

    .alert-text {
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

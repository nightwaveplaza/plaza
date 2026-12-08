<template>
  <win-window-body>
    <win-row gap="md" align="center">
      <div class="alert-icon" :class="params.type" />
      <p class="mb-0 lh-sm win-flex-grow" v-html="params.text" />
    </win-row>

    <win-actions align="center">
      <win-button primary @click="closeWindow(winId!)">
        {{ t('buttons.ok') }}
      </win-button>
    </win-actions>
  </win-window-body>
</template>

<script setup lang="ts">
  import { useI18n } from 'vue-i18n';
  import { computed, inject, type Ref } from 'vue';
  import type { AlertWindowParams } from '@app/types/types.ts';
  import { useWindows } from '@app/composables/useWindows.ts';
  const { t } = useI18n();

  const { openedWindows, closeWindow } = useWindows();
  const winId: Ref<string> | undefined = inject('windowId');

  const params = computed(() => openedWindows.value[winId!.value]?.params as AlertWindowParams);
</script>

<style lang="scss">
  .window-alert {
    .alert-icon {
      width: 32px;
      height: 32px;
      flex-shrink: 0;

      &.info {
        background-image: url('@app/assets/img/msg_info.png');
      }

      &.warn {
        background-image: url('@app/assets/img/msg_warning.png');
      }
    }
  }
</style>

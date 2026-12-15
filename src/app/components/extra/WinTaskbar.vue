<template>
  <div class="win-taskbar-wrapper" :class="{ 'is-top': taskbarPosition === 'top' }">
    <win-start-menu />

    <div class="win-taskbar">
      <win-start-button
        class="win-hide-sm"
        style="min-width: 54px; justify-content: center"
      />

      <div class="divider-wrap">
        <div class="divider" />
      </div>

      <win-button
        v-for="window in openedWindows"
        :key="window.id"
        compact
        class="win-taskbar__item"
        :class="{ active: activeWindow === window.id && !window.isMinimized }"
        :icon="getWindowIcon(window)"
        @click="toggleMinimize(window.id)"
      >
        {{ window.title ? window.title : window.titleKey ? t(window.titleKey) : ' ' }}
      </win-button>

      <div class="local-time" :title="fullDate">
        <win-connection-status />
        <div class="local-time__text">{{ time }}</div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { onBeforeMount, onMounted, onUnmounted, ref, watch } from 'vue';
  import { i18n } from '@locales/_i18n.ts';
  import { useWindows } from '@app/composables/useWindows.ts';
  import { useAppSettings } from '@app/composables/useAppSettings.ts';
  import { useI18n } from 'vue-i18n';
  import { getWindowIcon } from '@app/utils/icons.ts';

  const { toggleMinimize, openedWindows, activeWindow } = useWindows();
  const { taskbarPosition } = useAppSettings();
  const { t } = useI18n();

  const time = ref('0:00 PM');
  const fullDate = ref('');
  let timerId = 0;

  function getNow(): void {
    const now = new Date();
    const locale = i18n.global.locale.value as Intl.LocalesArgument;
    time.value = now.toLocaleString(locale, {
      hour: 'numeric',
      minute: 'numeric',
    });
    fullDate.value = now.toLocaleDateString(locale, {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  }

  watch(i18n.global.locale, getNow);

  onBeforeMount(() => {
    getNow();
  });

  onMounted(() => {
    timerId = window.setInterval(getNow, 1000);
  });

  onUnmounted(() => {
    window.clearInterval(timerId);
  });
</script>

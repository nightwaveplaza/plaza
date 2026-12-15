<template>
  <win-window-body>
    <form class="win-stack win-gap--md" @submit.prevent="start">
      <win-stack v-if="active" gap="xs" align="center" class="win-text-center">
      <p>{{ t('win.player_timer.title') }}</p>
      <p class="time-left">
        {{ timeText }}
      </p>
    </win-stack>

    <win-stack v-else gap="md">
      <p class="win-text-center">
        {{ t('win.player_timer.info') }}
      </p>

      <win-row gap="xs" align="center">
        <win-button compact @click="add(-10)">-10</win-button>
        <win-button compact @click="add(-5)">-5</win-button>
        <win-input
          v-model.number="minutes"
          class="win-flex-grow"
          :block="false"
          type="number"
          numeric
          align="center"
        />
        <win-button compact @click="add(5)">+5</win-button>
        <win-button compact @click="add(10)">+10</win-button>
      </win-row>
    </win-stack>

    <win-actions align="end">
      <win-button primary type="submit">
        {{ btnText }}
      </win-button>
      <win-button @click="closeWindow(Win.PLAYER_TIMER)">
        {{ t('buttons.cancel') }}
      </win-button>
    </win-actions>
    </form>
  </win-window-body>
</template>

<script setup lang="ts">
  import { computed, onUnmounted, ref, watch } from 'vue';
  import { useI18n } from 'vue-i18n';
  import { useWindows } from '@app/composables/useWindows.ts';
  import { useWindowDialogs } from '@app/composables/useWindowDialogs.ts';
  import { Win } from '@app/types';
  import { fmtDuration } from '@app/utils/timeFormats.ts';
  import { useSleepTimer } from '@app/composables/useSleepTimer.ts';

  const { t } = useI18n();
  const { closeWindow } = useWindows();
  const { showAlert } = useWindowDialogs();
  const { sleepTime } = useSleepTimer();

  const minutes = ref(20);
  const now = ref(Date.now());

  const active = computed(() => sleepTime.value > 0 && Date.now() < sleepTime.value);
  const btnText = computed(() =>
    active.value ? t('win.player_timer.stop') : t('win.player_timer.start'),
  );
  const timeText = computed(() => {
    if (!active.value) return '';
    const remaining = Math.max(0, sleepTime.value - now.value);
    return fmtDuration(remaining / 1000);
  });

  let intervalId = 0;

  function start(): void {
    if (active.value) {
      sleepTime.value = 0;
    } else {
      sleepTime.value = Date.now() + minutes.value * 60 * 1000;
      showAlert(
        t('win.player_timer.alert', { minutes: minutes.value }),
        t('win.player_timer.timer_set'),
        'info',
      );
    }

    closeWindow(Win.PLAYER_TIMER);
  }

  function add(amount: number): void {
    let newMinutes = minutes.value;
    newMinutes = newMinutes ? minutes.value + amount : 0;
    minutes.value = newMinutes <= 0 ? 1 : newMinutes;
  }

  watch(
    active,
    isActive => {
      if (isActive) {
        now.value = Date.now();
        intervalId = window.setInterval(() => {
          now.value = Date.now();
        }, 1000);
      } else {
        clearInterval(intervalId);
      }
    },
    { immediate: true },
  );

  onUnmounted(() => clearInterval(intervalId));
</script>

<style lang="scss">
  #window-player-timer {
    .time-left {
      font-size: 14px;
      font-weight: bold;
    }
  }
</style>

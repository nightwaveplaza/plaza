<template>
  <win-window-body>
    <form class="win-stack win-gap--md" @submit.prevent="start">
      <win-stack gap="md" align="center" class="timer-body">
        <p v-if="active" class="time-left">{{ timeText }}</p>
        <win-stack v-else gap="sm" align="center">
          <label for="timer-minutes">{{ t('win.player_timer.info') }}</label>
          <win-row>
            <win-button class="timer-step" :disabled="minutes <= 1" @click="add(-5)">
              -{{ stepText }}
            </win-button>
            <win-input
              id="timer-minutes"
              v-model.number="minutes"
              class="timer-input"
              :block="false"
              type="number"
              inputmode="numeric"
              min="1"
              required
              align="center"
              @keydown.up.prevent="add(5)"
              @keydown.down.prevent="add(-5)"
            />
            <win-button class="timer-step" @click="add(5)">+{{ stepText }}</win-button>
          </win-row>
        </win-stack>
        <win-row gap="sm" class="timer-preview">
          <template v-if="active || validMinutes">
            <win-icon icon="clock" :size="16" />
            <span>{{ t('win.player_timer.stops_at', { time: stopTimeText }) }}</span>
          </template>
        </win-row>
      </win-stack>

      <hr class="timer-divider" />

      <win-actions align="center" class="timer-actions">
        <win-button primary type="submit" :disabled="!active && !validMinutes">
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
  import { computed, onMounted, onUnmounted, ref } from 'vue';
  import { useI18n } from 'vue-i18n';
  import { useWindows } from '@app/composables/useWindows.ts';
  import { useWindowDialogs } from '@app/composables/useWindowDialogs.ts';
  import { Win } from '@app/types';
  import { fmtDuration, fmtTime } from '@app/utils/timeFormats.ts';
  import { useSleepTimer } from '@app/composables/useSleepTimer.ts';

  const { t, locale } = useI18n();
  const { closeWindow } = useWindows();
  const { showAlert } = useWindowDialogs();
  const { sleepTime } = useSleepTimer();

  const minutes = ref(25);
  const now = ref(Date.now());

  const stepText = computed(() => {
    try {
      return new Intl.NumberFormat(locale.value, { style: 'unit', unit: 'minute' }).format(5);
    } catch {
      return `5 ${t('win.player_timer.minutes_short')}`;
    }
  });

  const active = computed(() => sleepTime.value > 0 && now.value < sleepTime.value);
  const btnText = computed(() =>
    active.value ? t('win.player_timer.stop') : t('win.player_timer.start'),
  );
  const timeText = computed(() => {
    if (!active.value) return '';
    const remaining = Math.max(0, sleepTime.value - now.value);
    return fmtDuration(remaining / 1000);
  });
  const stopTime = computed(() => now.value + minutes.value * 60_000);
  const validMinutes = computed(
    () =>
      Number.isInteger(minutes.value) &&
      minutes.value > 0 &&
      !isNaN(new Date(stopTime.value).getTime()),
  );
  const stopTimeText = computed(() =>
    fmtTime((active.value ? sleepTime.value : stopTime.value) / 1000),
  );

  let intervalId = 0;

  function start(): void {
    if (active.value) {
      sleepTime.value = 0;
    } else {
      if (!validMinutes.value) return;
      sleepTime.value = Date.now() + minutes.value * 60_000;
      showAlert(
        t('win.player_timer.alert', { minutes: minutes.value }),
        t('win.player_timer.timer_set'),
        'info',
      );
    }

    closeWindow(Win.PLAYER_TIMER);
  }

  function add(amount: number): void {
    minutes.value = Math.max(1, Math.floor(minutes.value || 0) + amount);
  }

  onMounted(() => {
    intervalId = window.setInterval(() => {
      now.value = Date.now();
    }, 1000);
  });

  onUnmounted(() => clearInterval(intervalId));
</script>

<style lang="scss">
  #window-player-timer {
    .timer-body {
      text-align: center;
    }

    .time-left,
    .timer-input {
      font-family: monospace;
    }

    .time-left {
      line-height: 23px;
      font-size: 16px;
      font-weight: bold;
    }

    .timer-preview {
      min-height: 16px;
    }

    .timer-actions {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      align-self: center;
    }

    .timer-step {
      touch-action: manipulation;

      @media (pointer: coarse) {
        min-height: 32px;
      }
    }

    .timer-input {
      width: 62px;
      appearance: textfield;
      -moz-appearance: textfield;

      &::-webkit-outer-spin-button,
      &::-webkit-inner-spin-button {
        -webkit-appearance: none;
        margin: 0;
      }
    }

    .timer-divider {
      height: 0;
      margin: 0;
      border: 0;
      border-top: var(--ui-px) solid var(--window-shadow-dark);
      border-bottom: var(--ui-px) solid var(--window-shadow-light);
    }
  }
</style>

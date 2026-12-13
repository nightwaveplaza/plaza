<template>
  <win-icon :icon="statusIcon" :size="16" class="win-connection-status" />
</template>

<script setup lang="ts">
  import { computed, onBeforeUnmount, ref, watch } from 'vue';
  import { useNowPlayingStatus } from '@app/composables/player/useNowPlayingStatus.ts';
  import { useSocketStore } from '@app/composables/useSocketStore.ts';

  const { listeners, song, reactions } = useNowPlayingStatus();
  const { isConnected } = useSocketStore();

  const blink = ref(false);
  const swapPhase = ref(false);
  let blinkTimer: ReturnType<typeof setTimeout> | null = null;
  let swapTimer: ReturnType<typeof setInterval> | null = null;

  const statusIcon = computed(() => {
    if (blink.value) {
      return 'conn_pcs_on_off';
    }
    if (isConnected.value) {
      return 'conn_pcs_on_on';
    }
    return swapPhase.value ? 'conn_pcs_on_off' : 'conn_pcs_off_on';
  });

  function startSwap(): void {
    if (swapTimer) {
      return;
    }
    swapPhase.value = false;
    swapTimer = setInterval(() => {
      swapPhase.value = !swapPhase.value;
    }, 500);
  }

  function stopSwap(): void {
    if (swapTimer) {
      clearInterval(swapTimer);
      swapTimer = null;
    }
    swapPhase.value = false;
  }

  function triggerBlink(): void {
    blink.value = true;

    if (blinkTimer) {
      clearTimeout(blinkTimer);
    }

    blinkTimer = setTimeout(() => {
      blink.value = false;
    }, 750);
  }

  watch(
    isConnected,
    connected => {
      if (connected) {
        stopSwap();
      } else {
        startSwap();
      }
    },
    { immediate: true },
  );

  watch([listeners, reactions, song], triggerBlink);

  onBeforeUnmount(() => {
    stopSwap();
    if (blinkTimer) {
      clearTimeout(blinkTimer);
      blinkTimer = null;
    }
  });
</script>

<style lang="scss">
  .win-connection-status {
    margin-top: -1px;
    margin-left: 6px;
    float: left;
  }
</style>

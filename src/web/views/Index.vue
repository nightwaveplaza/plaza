<template>
  <span v-if="false" />
</template>

<script setup lang="ts">
  import { onMounted, watch } from 'vue';
  import { useWindows } from '@app/composables/useWindows.ts';
  import { useNewsPopup } from '@app/composables/useNewsPopup.ts';
  import { usePlatform } from '@app/platform/index.ts';
  import { Win } from '@app/types';
  import { useNowPlayingStatus } from '@app/composables/player/useNowPlayingStatus.ts';
  import { initAppSocket } from '@app/services/initAppSocket.ts';

  const { openWindow, closeWindow } = useWindows();
  const { openNewsIfUpdated } = useNewsPopup();
  const platform = usePlatform();
  const { auth } = platform;
  const { song } = useNowPlayingStatus();

  initAppSocket();

  function openPlayer(): void {
    openWindow(Win.PLAYER);
    closeWindow(Win.LOADING);
    openNewsIfUpdated();

    if (typeof window.requestIdleCallback === 'function') {
      window.requestIdleCallback(() => platform.preloadAudio?.());
    } else {
      window.setTimeout(() => platform.preloadAudio?.(), 300);
    }
  }

  onMounted(() => {
    openWindow(Win.LOADING);
    auth.restoreSession();

    if (song.id) {
      openPlayer();
      return;
    }

    // waiting for the first status response then check news and open up player
    watch(() => song.id, openPlayer, { once: true });
  });
</script>

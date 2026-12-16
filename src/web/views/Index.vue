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
  const { auth } = usePlatform();
  const { song } = useNowPlayingStatus();

  initAppSocket();

  onMounted(() => {
    openWindow(Win.LOADING);
    auth.restoreSession();
  });

  // waiting for the first status response then check news and open up player
  watch(
    () => song.id,
    () => {
      openWindow(Win.PLAYER);
      closeWindow(Win.LOADING);
      openNewsIfUpdated();
    },
    { once: true },
  );
</script>

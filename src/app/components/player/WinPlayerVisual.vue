<template>
  <canvas ref="canvas" class="player-visual" />
</template>

<script setup lang="ts">
  import { onMounted, onUnmounted, ref } from 'vue';
  import { useAudioPlayer } from '@app/composables/player/useAudioPlayer.ts';

  const { setVisualCanvas } = useAudioPlayer();
  const canvas = ref<HTMLCanvasElement | null>(null);

  onMounted(() => {
    if (canvas.value) {
      setVisualCanvas(canvas.value);
    }
  });

  onUnmounted(() => {
    setVisualCanvas(null);
  });
</script>

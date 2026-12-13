<template>
  <canvas
    ref="canvasRef"
    :width="frameWidth"
    :height="frameHeight"
    class="win-sprite"
    :style="canvasStyle"
  />
</template>

<script setup lang="ts">
  import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';

  const props = withDefaults(
    defineProps<{
      src: string;
      frameWidth?: number;
      frameHeight?: number;
      frames?: number;
      frameDuration?: number;
      direction?: 'vertical' | 'horizontal';
    }>(),
    {
      frameWidth: 32,
      frameHeight: 32,
      frameDuration: 100,
      direction: 'vertical',
    },
  );

  const canvasRef = ref<HTMLCanvasElement | null>(null);
  const canvasStyle = computed(() => ({
    width: `${props.frameWidth}px`,
    height: `${props.frameHeight}px`,
  }));

  let frameTimer: number | null = null;
  let spriteImage: HTMLImageElement | null = null;

  function stopAnimation(): void {
    if (frameTimer !== null) {
      window.clearInterval(frameTimer);
      frameTimer = null;
    }
    if (spriteImage) {
      spriteImage.onload = null;
      spriteImage.onerror = null;
      spriteImage = null;
    }
  }

  function startAnimation(): void {
    stopAnimation();

    const canvas = canvasRef.value;
    const ctx = canvas?.getContext('2d');
    if (!ctx) return;

    ctx.imageSmoothingEnabled = false;

    const img = new Image();
    spriteImage = img;

    const onReady = (): void => {
      if (spriteImage !== img) return;

      const rawFrames =
        props.frames ??
        Math.floor(
          props.direction === 'horizontal'
            ? img.naturalWidth / props.frameWidth
            : img.naturalHeight / props.frameHeight,
        );
      const totalFrames = Math.max(1, rawFrames);

      let frame = 0;

      const drawFrame = (): void => {
        const sx = props.direction === 'horizontal' ? frame * props.frameWidth : 0;
        const sy = props.direction === 'vertical' ? frame * props.frameHeight : 0;
        ctx.clearRect(0, 0, props.frameWidth, props.frameHeight);
        ctx.drawImage(
          img,
          sx,
          sy,
          props.frameWidth,
          props.frameHeight,
          0,
          0,
          props.frameWidth,
          props.frameHeight,
        );
      };

      drawFrame();

      if (totalFrames > 1 && props.frameDuration > 0) {
        frameTimer = window.setInterval(() => {
          frame = (frame + 1) % totalFrames;
          drawFrame();
        }, props.frameDuration);
      }
    };

    img.onload = onReady;
    img.src = props.src;

    if (img.complete && img.naturalWidth > 0) {
      img.onload = null;
      onReady();
    }
  }

  onMounted(startAnimation);

  watch(
    () => [
      props.src,
      props.frameWidth,
      props.frameHeight,
      props.frames,
      props.frameDuration,
      props.direction,
    ],
    () => {
      if (canvasRef.value) {
        startAnimation();
      }
    },
    { flush: 'post' },
  );

  onBeforeUnmount(stopAnimation);
</script>

<template>
  <canvas
    ref="canvasRef"
    :width="canvasWidth"
    :height="canvasHeight"
    class="win-sprite"
    :style="canvasStyle"
  />
</template>

<script setup lang="ts">
  import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';

  const props = withDefaults(
    defineProps<{
      src: string;
      src2x?: string;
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

  const dpr = ref(typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1);
  const scale = computed(() => (props.src2x && dpr.value > 1 ? 2 : 1));
  const activeSrc = computed(() => (scale.value === 2 && props.src2x ? props.src2x : props.src));
  const canvasWidth = computed(() => props.frameWidth * scale.value);
  const canvasHeight = computed(() => props.frameHeight * scale.value);

  const canvasRef = ref<HTMLCanvasElement | null>(null);
  const canvasStyle = computed(() => ({
    width: `${props.frameWidth}px`,
    height: `${props.frameHeight}px`,
  }));

  let frameTimer: number | null = null;
  let spriteImage: HTMLImageElement | null = null;

  function updateDpr(): void {
    const next = window.devicePixelRatio || 1;
    if (next !== dpr.value) {
      dpr.value = next;
    }
  }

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

    const frameW = canvasWidth.value;
    const frameH = canvasHeight.value;
    const src = activeSrc.value;

    const img = new Image();
    spriteImage = img;

    const onReady = (): void => {
      if (spriteImage !== img) return;

      const rawFrames =
        props.frames ??
        Math.floor(
          props.direction === 'horizontal' ? img.naturalWidth / frameW : img.naturalHeight / frameH,
        );
      const totalFrames = Math.max(1, rawFrames);

      let frame = 0;

      const drawFrame = (): void => {
        const sx = props.direction === 'horizontal' ? frame * frameW : 0;
        const sy = props.direction === 'vertical' ? frame * frameH : 0;
        ctx.clearRect(0, 0, frameW, frameH);
        ctx.drawImage(img, sx, sy, frameW, frameH, 0, 0, frameW, frameH);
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
    img.src = src;

    if (img.complete && img.naturalWidth > 0) {
      img.onload = null;
      onReady();
    }
  }

  onMounted(() => {
    window.addEventListener('resize', updateDpr, { passive: true });
    startAnimation();
  });

  watch(
    () => [
      activeSrc.value,
      canvasWidth.value,
      canvasHeight.value,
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

  onBeforeUnmount(() => {
    window.removeEventListener('resize', updateDpr);
    stopAnimation();
  });
</script>

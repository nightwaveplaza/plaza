<template>
  <win-window-body>
    <div class="loading-layout">
      <canvas ref="iconCanvas" width="32" height="32" class="loading-icon" aria-hidden="true" />

      <win-stack gap="xs" grow class="loading-status">
        <p class="loading-status__text">
          {{ t('win.loading.status') }}
        </p>
        <win-loading-bar />
        <p class="loading-status__version">
          {{ t('win.about.version') }}: {{ hostVersion ? `${hostVersion} / ` : '' }}{{ version }}
        </p>
      </win-stack>

      <win-button disabled class="loading-cancel">
        {{ t('buttons.cancel') }}
      </win-button>
    </div>
  </win-window-body>
</template>

<script setup lang="ts">
  import { onBeforeUnmount, onMounted, ref } from 'vue';
  import { useI18n } from 'vue-i18n';
  import { usePlatform } from '@app/platform/index.ts';
  import dialupSpriteUrl from '@app/assets/img/dialup-connecting.png';

  const FRAME_SIZE = 32;
  const FRAME_COUNT = 6;
  const FRAME_DURATION_MS = 200;

  const { t } = useI18n();
  const { hostVersion } = usePlatform();
  const version = __APP_VERSION__ ?? 'n/a';
  const iconCanvas = ref<HTMLCanvasElement | null>(null);

  let frameTimer: number | null = null;
  let spriteImage: HTMLImageElement | null = null;

  onMounted(() => {
    const canvas = iconCanvas.value;
    const ctx = canvas?.getContext('2d');
    if (!ctx) return;

    ctx.imageSmoothingEnabled = false;

    const img = new Image();
    spriteImage = img;
    let frame = 0;

    const drawFrame = (): void => {
      ctx.clearRect(0, 0, FRAME_SIZE, FRAME_SIZE);
      ctx.drawImage(
        img,
        0,
        frame * FRAME_SIZE,
        FRAME_SIZE,
        FRAME_SIZE,
        0,
        0,
        FRAME_SIZE,
        FRAME_SIZE,
      );
    };

    const startAnimation = (): void => {
      if (frameTimer !== null) return;
      drawFrame();
      frameTimer = window.setInterval(() => {
        frame = (frame + 1) % FRAME_COUNT;
        drawFrame();
      }, FRAME_DURATION_MS);
    };

    img.onload = startAnimation;
    img.src = dialupSpriteUrl;

    if (img.complete && img.naturalWidth > 0) {
      img.onload = null;
      startAnimation();
    }
  });

  onBeforeUnmount(() => {
    if (frameTimer !== null) {
      window.clearInterval(frameTimer);
      frameTimer = null;
    }
    if (spriteImage) {
      spriteImage.onload = null;
      spriteImage = null;
    }
  });
</script>

<style lang="scss">
  #window-loading {
    .loading-layout {
      display: flex;
      align-items: flex-start;
    }

    .loading-icon {
      display: block;
      width: 32px;
      height: 32px;
      flex-shrink: 0;
      image-rendering: -moz-crisp-edges;
      image-rendering: crisp-edges;
      image-rendering: pixelated;
    }

    .loading-status {
      margin-left: 12px;
      min-width: 0;

      &__text {
        line-height: 1.25;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      &__version {
        font-size: 0.875em;
        line-height: 1.25;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        color: var(--color-disabled);
        text-shadow: 1px 1px 0 var(--window-shadow-light);
      }
    }

    .loading-cancel {
      flex-shrink: 0;
      margin-left: 14px;
    }
  }
</style>

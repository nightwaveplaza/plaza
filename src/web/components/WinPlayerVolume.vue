<template>
  <div class="player-volume">
    <win-icon
      :icon="muted ? 'volume_mute' : 'volume'"
      :size="16"
      role="button"
      tabindex="0"
      :aria-pressed="muted"
      class="player-volume-icon"
      @click="emit('toggle-mute')"
      @keydown.enter.prevent="emit('toggle-mute')"
      @keydown.space.prevent="emit('toggle-mute')"
    />
    <div class="player-volume-control">
      <div id="player-volume-range" ref="volumeSlider" />
    </div>
    <div class="player-volume-line simple-border" />
  </div>
</template>

<script setup lang="ts">
  import { onMounted, onUnmounted, ref, watch } from 'vue';
  import noUiSlider from 'nouislider';
  import type { API as noUiSliderAPI } from 'nouislider';

  const props = defineProps<{
    volume: number;
    muted: boolean;
  }>();

  const emit = defineEmits<{
    (e: 'update-volume', newVolume: number): void;
    (e: 'commit-volume', newVolume: number): void;
    (e: 'toggle-mute'): void;
  }>();

  const volumeSlider = ref<HTMLDivElement | null>(null);

  let sliderInstance: noUiSliderAPI | null = null;
  let isSliding = false;

  function createSlider(): void {
    if (volumeSlider.value) {
      sliderInstance = noUiSlider.create(volumeSlider.value, {
        start: [props.volume],
        range: {
          min: [0],
          max: [100],
        },
      });

      sliderInstance.on('start', () => {
        isSliding = true;
      });

      sliderInstance.on('end', () => {
        isSliding = false;
      });

      sliderInstance.on('slide', (values: (string | number)[]) => {
        const newVolume = Math.round(Number(values[0]));
        emit('update-volume', newVolume);
      });

      sliderInstance.on('change', (values: (string | number)[]) => {
        const newVolume = Math.round(Number(values[0]));
        emit('commit-volume', newVolume);
      });
    }
  }

  onMounted(() => {
    createSlider();
  });

  onUnmounted(() => {
    sliderInstance?.destroy();
    sliderInstance = null;
  });

  // Skip syncing while actively dragging so noUiSlider movement stays smooth
  watch(
    () => props.volume,
    newVolume => {
      if (!sliderInstance || isSliding) {
        return;
      }
      const current = sliderInstance.get();
      const currentNum = Math.round(Number(Array.isArray(current) ? current[0] : current));
      if (currentNum !== newVolume) {
        sliderInstance.set(newVolume, false);
      }
    },
  );
</script>

<style lang="scss">
  #window-player {
    .player-volume {
      height: 26px;
    }

    .player-volume-icon {
      float: right;
      margin: 5px 0 0 0;
      cursor: pointer;

      &:focus-visible {
        outline: 1px dotted var(--color);
      }
    }

    .player-volume-control {
      margin: 0 21px 0 0;
      height: 26px;
    }

    .player-volume-line {
      height: 4px;
      border-radius: 0;
      position: absolute;
      top: 10px;
      left: 0;
      right: 23px;
    }

    .noUi-horizontal .noUi-handle {
      right: -18px;
    }
  }
</style>

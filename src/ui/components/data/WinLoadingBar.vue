<template>
  <div ref="trackRef" class="win-loading-bar" role="progressbar" :style="trackStyle">
    <div v-if="chunkCount > 0" class="win-loading-bar__viewport">
      <div class="win-loading-bar__lane" :style="laneStyle">
        <div class="win-loading-bar__runner" :style="runnerStyle" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { computed, type CSSProperties, onBeforeUnmount, onMounted, ref } from 'vue';

  const BORDER_INSET = 2;
  const LED_GAP = 2;
  const MAX_GROUP_CHUNKS = 4;
  const STEP_DURATION_SEC = 0.1;

  const props = withDefaults(
    defineProps<{
      height?: number;
    }>(),
    {
      height: 16,
    },
  );

  const trackRef = ref<HTMLDivElement | null>(null);
  const trackWidth = ref(0);
  let resizeObserver: ResizeObserver | null = null;

  const innerHeight = computed(() => Math.max(4, props.height - BORDER_INSET * 2));
  const chunkWidth = computed(() => Math.max(4, Math.round((innerHeight.value * 2) / 3)));
  const pitch = computed(() => chunkWidth.value + LED_GAP);
  const innerWidth = computed(() => Math.max(0, trackWidth.value - BORDER_INSET * 2));
  const chunkCount = computed(() => Math.ceil(innerWidth.value / pitch.value));
  const groupChunks = computed(() => Math.min(MAX_GROUP_CHUNKS, Math.max(1, chunkCount.value)));
  const totalSteps = computed(() => chunkCount.value + groupChunks.value);

  const trackStyle = computed<CSSProperties>(() => ({
    height: `${props.height}px`,
  }));

  const laneStyle = computed<CSSProperties>(() => ({
    left: `${-groupChunks.value * pitch.value}px`,
    width: `${totalSteps.value * pitch.value}px`,
  }));

  const runnerStyle = computed<CSSProperties>(() => ({
    width: `${groupChunks.value * pitch.value - LED_GAP}px`,
    backgroundImage: `linear-gradient(to right, var(--bg-selected) 0, var(--bg-selected) ${chunkWidth.value}px, transparent ${chunkWidth.value}px, transparent 100%)`,
    backgroundSize: `${pitch.value}px 100%`,
    animationTimingFunction: `steps(${totalSteps.value}, end)`,
    animationDuration: `${totalSteps.value * STEP_DURATION_SEC}s`,
  }));

  onMounted(() => {
    const el = trackRef.value;
    if (!el) return;

    trackWidth.value = el.clientWidth;

    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(entries => {
        for (const entry of entries) {
          trackWidth.value = entry.contentRect.width;
        }
      });
      resizeObserver.observe(el);
    }
  });

  onBeforeUnmount(() => {
    if (resizeObserver) {
      resizeObserver.disconnect();
      resizeObserver = null;
    }
  });
</script>

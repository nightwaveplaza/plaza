<template>
  <div ref="list" class="win-list" :class="{ scroll }">
    <div v-if="$slots.empty" class="win-list__empty">
      <slot name="empty" />
    </div>
    <template v-else-if="scroll">
      <simplebar ref="scrollbar" :scrollbar-min-size="16" data-simplebar-auto-hide="false">
        <table class="hover is-selectable">
          <slot />
        </table>
      </simplebar>
      <button
        type="button"
        tabindex="-1"
        aria-label="Scroll up"
        class="win-list__scroll-btn win-list__scroll-btn--up"
        @pointerdown.prevent="startScroll(-1)"
        @pointerup="stopScroll"
        @pointerleave="stopScroll"
        @pointercancel="stopScroll"
      />
      <button
        type="button"
        tabindex="-1"
        aria-label="Scroll down"
        class="win-list__scroll-btn win-list__scroll-btn--down"
        @pointerdown.prevent="startScroll(1)"
        @pointerup="stopScroll"
        @pointerleave="stopScroll"
        @pointercancel="stopScroll"
      />
    </template>
    <table v-else class="hover is-selectable">
      <slot />
    </table>
  </div>
</template>

<script setup lang="ts">
  import { onBeforeUnmount, onMounted, ref } from 'vue';
  import simplebar from 'simplebar-vue';

  const props = withDefaults(
    defineProps<{
      // Enable scrolling
      scroll?: boolean;
    }>(),
    {
      scroll: false,
    },
  );

  // Refs to DOM
  const list = ref<HTMLDivElement | null>(null);
  const scrollbar = ref<{ recalculate(): void } | null>(null);
  let resizeObserver: ResizeObserver | null = null;
  let scrollTimeout: ReturnType<typeof setTimeout> | null = null;
  let scrollInterval: ReturnType<typeof setInterval> | null = null;

  function scrollTop(): void {
    scrollbar.value?.recalculate();
  }

  function scrollByStep(dir: -1 | 1, amount: number): void {
    const wrapper = list.value?.querySelector<HTMLElement>('.simplebar-content-wrapper');
    if (wrapper) {
      wrapper.scrollTop += dir * amount;
    }
  }

  function stopScroll(): void {
    if (scrollTimeout !== null) {
      clearTimeout(scrollTimeout);
      scrollTimeout = null;
    }
    if (scrollInterval !== null) {
      clearInterval(scrollInterval);
      scrollInterval = null;
    }
  }

  function startScroll(dir: -1 | 1): void {
    stopScroll();
    scrollByStep(dir, 32);
    scrollTimeout = setTimeout(() => {
      scrollInterval = setInterval(() => {
        scrollByStep(dir, 24);
      }, 50);
    }, 300);
  }

  onMounted(() => {
    if (props.scroll && list.value && typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(() => {
        scrollbar.value?.recalculate();
      });
      resizeObserver.observe(list.value);
    }
  });

  onBeforeUnmount(() => {
    stopScroll();
    resizeObserver?.disconnect();
    resizeObserver = null;
  });

  defineExpose({
    list,
    scrollTop,
  });
</script>

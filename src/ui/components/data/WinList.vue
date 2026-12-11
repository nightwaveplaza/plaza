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
        class="win-scroll-btn win-scroll-btn--up"
        @pointerdown.prevent="startScroll(-1)"
        @pointerup="stopScroll"
        @pointerleave="stopScroll"
        @pointercancel="stopScroll"
      />
      <button
        type="button"
        tabindex="-1"
        aria-label="Scroll down"
        class="win-scroll-btn win-scroll-btn--down"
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
  import { ref } from 'vue';
  import simplebar from 'simplebar-vue';
  import { useSimplebarScroll, type SimplebarInstance } from '@ui/utils/useSimplebarScroll.ts';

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
  const scrollbar = ref<SimplebarInstance | null>(null);
  const { startScroll, stopScroll, scrollTop } = useSimplebarScroll(list, scrollbar, props.scroll);

  defineExpose({
    list,
    scrollTop,
  });
</script>

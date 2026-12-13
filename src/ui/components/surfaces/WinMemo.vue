<template>
  <div
    ref="memo"
    class="win-memo"
    :class="[`win-memo--pad-${padding}`, { scroll, 'is-selectable': selectable }]"
  >
    <template v-if="scroll">
      <simplebar ref="scrollbar" :scrollbar-min-size="16" data-simplebar-auto-hide="false">
        <slot />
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
    <slot v-else />
  </div>
</template>

<script setup lang="ts">
  import { ref } from 'vue';
  import simplebar from 'simplebar-vue';
  import type { UiSpacing } from '@ui/types.ts';
  import { useSimplebarScroll, type SimplebarInstance } from '@ui/utils/useSimplebarScroll.ts';

  const props = withDefaults(
    defineProps<{
      padding?: UiSpacing;
      scroll?: boolean;
      selectable?: boolean;
    }>(),
    {
      padding: 'sm',
      scroll: false,
      selectable: true,
    },
  );

  const memo = ref<HTMLDivElement | null>(null);
  const scrollbar = ref<SimplebarInstance | null>(null);
  const { startScroll, stopScroll, scrollTop } = useSimplebarScroll(memo, scrollbar, props.scroll);

  defineExpose({
    memo,
    scrollTop,
  });
</script>

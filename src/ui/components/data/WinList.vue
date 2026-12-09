<template>
  <div ref="list" class="win-list" :class="{ scroll }">
    <div v-if="$slots.empty" class="win-list__empty">
      <slot name="empty" />
    </div>
    <simplebar v-else-if="scroll" ref="scrollbar" data-simplebar-auto-hide="false">
      <table class="hover is-selectable">
        <slot />
      </table>
    </simplebar>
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

  function scrollTop(): void {
    scrollbar.value?.recalculate();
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
    resizeObserver?.disconnect();
    resizeObserver = null;
  });

  defineExpose({
    list,
    scrollTop,
  });
</script>

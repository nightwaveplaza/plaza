<template>
  <div
    :id="id"
    ref="root"
    class="win-listbox"
    :class="{
      'win-listbox--disabled': disabled,
      'win-listbox--empty': items.length === 0,
    }"
    role="listbox"
    :aria-label="ariaLabel"
    :aria-disabled="disabled || undefined"
    :aria-activedescendant="activeOptionId"
    :tabindex="disabled ? -1 : 0"
    @keydown="onKeydown"
  >
    <div v-if="items.length === 0" class="win-listbox__empty">
      <slot name="empty">{{ emptyText }}</slot>
    </div>
    <template v-else>
      <simplebar ref="scrollbar" :scrollbar-min-size="16" data-simplebar-auto-hide="false">
        <div class="win-listbox__items">
          <div
            v-for="(item, idx) in items"
            :id="optionId(idx)"
            :key="item.value"
            role="option"
            class="win-listbox__option"
            :class="{
              'is-selected': item.value === model,
              'is-disabled': item.disabled,
            }"
            :aria-selected="item.value === model"
            :aria-disabled="item.disabled || undefined"
            @click="handleOptionClick(item)"
          >
            <slot name="option" :item="item" :selected="item.value === model">
              {{ item.label }}
            </slot>
          </div>
        </div>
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
  </div>
</template>

<script lang="ts">
  let nextListBoxId = 0;

  function allocateListBoxId(): number {
    nextListBoxId += 1;
    return nextListBoxId;
  }
</script>

<script setup lang="ts" generic="T extends string | number = string">
  import { computed, nextTick, ref, watch } from 'vue';
  import simplebar from 'simplebar-vue';
  import type { UiListBoxOption } from '@ui/types.ts';
  import { useSimplebarScroll, type SimplebarInstance } from '@ui/utils/useSimplebarScroll.ts';

  const model = defineModel<T>();

  const props = withDefaults(
    defineProps<{
      items?: UiListBoxOption<T>[];
      id?: string;
      ariaLabel?: string;
      disabled?: boolean;
      emptyText?: string;
    }>(),
    {
      items: () => [],
      id: undefined,
      ariaLabel: undefined,
      disabled: false,
      emptyText: '',
    },
  );

  const emit = defineEmits<{
    select: [value: T];
  }>();

  const instancePrefix = `win-listbox-${allocateListBoxId()}`;
  const root = ref<HTMLDivElement | null>(null);
  const scrollbar = ref<SimplebarInstance | null>(null);
  const { startScroll, stopScroll, recalculate } = useSimplebarScroll(root, scrollbar, true);

  const selectedIndex = computed(() => props.items.findIndex(item => item.value === model.value));

  const activeOptionId = computed(() =>
    selectedIndex.value >= 0 ? optionId(selectedIndex.value) : undefined,
  );

  function optionId(index: number): string {
    return `${instancePrefix}-opt-${index}`;
  }

  function selectItem(item: UiListBoxOption<T>): void {
    if (props.disabled || item.disabled) return;
    model.value = item.value;
    emit('select', item.value);
  }

  function handleOptionClick(item: UiListBoxOption<T>): void {
    if (props.disabled || item.disabled) return;
    selectItem(item);
    root.value?.focus();
  }

  function findNextEnabledIndex(startIndex: number, step: 1 | -1): number {
    const len = props.items.length;
    let idx = startIndex;
    while (idx >= 0 && idx < len) {
      if (!props.items[idx]?.disabled) {
        return idx;
      }
      idx += step;
    }
    return -1;
  }

  function moveSelection(targetIndex: number, fallbackStep: 1 | -1): void {
    const clamped = Math.min(Math.max(targetIndex, 0), props.items.length - 1);
    const nextIdx = findNextEnabledIndex(clamped, fallbackStep);
    if (nextIdx < 0) return;

    const item = props.items[nextIdx];
    if (!item) return;

    selectItem(item);
    nextTick(() => scrollToSelected());
  }

  function onKeydown(e: KeyboardEvent): void {
    if (props.disabled || props.items.length === 0) return;

    const currentIdx = selectedIndex.value;
    const lastIdx = props.items.length - 1;

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        moveSelection(currentIdx < 0 ? 0 : currentIdx + 1, 1);
        break;
      case 'ArrowUp':
        e.preventDefault();
        moveSelection(currentIdx < 0 ? lastIdx : currentIdx - 1, -1);
        break;
      case 'Home':
        e.preventDefault();
        moveSelection(0, 1);
        break;
      case 'End':
        e.preventDefault();
        moveSelection(lastIdx, -1);
        break;
      case 'PageDown':
        e.preventDefault();
        moveSelection(currentIdx < 0 ? 0 : currentIdx + 5, 1);
        break;
      case 'PageUp':
        e.preventDefault();
        moveSelection(currentIdx < 0 ? 0 : currentIdx - 5, -1);
        break;
      case 'Enter':
      case ' ': {
        e.preventDefault();
        const current = currentIdx >= 0 ? props.items[currentIdx] : undefined;
        if (current && !current.disabled) {
          emit('select', current.value);
        }
        break;
      }
    }
  }

  function scrollToSelected(): void {
    recalculate();

    const wrapper = root.value?.querySelector<HTMLElement>('.simplebar-content-wrapper');
    const selectedEl = root.value?.querySelector<HTMLElement>('.win-listbox__option.is-selected');
    if (!wrapper || !selectedEl) return;

    const wrapperRect = wrapper.getBoundingClientRect();
    const elRect = selectedEl.getBoundingClientRect();
    const elTop = elRect.top - wrapperRect.top + wrapper.scrollTop;
    const elBottom = elTop + selectedEl.offsetHeight;
    const viewTop = wrapper.scrollTop;
    const viewBottom = viewTop + wrapper.clientHeight;

    if (elTop < viewTop) {
      wrapper.scrollTop = elTop;
    } else if (elBottom > viewBottom) {
      wrapper.scrollTop = elBottom - wrapper.clientHeight;
    }
  }

  watch(
    () => props.items.length,
    () => {
      nextTick(() => recalculate());
    },
  );

  defineExpose({
    scrollToSelected,
    focus: () => root.value?.focus(),
  });
</script>

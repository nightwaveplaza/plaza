<template>
  <button
    ref="buttonEl"
    :type="type"
    class="win-button"
    :class="{
      'win-button--primary': primary,
      'win-button--block': block,
      'win-button--compact': compact,
      active,
    }"
    :disabled="disabled"
    @click="emit('click', $event)"
  >
    <svg
      v-if="glyph"
      class="win-button__icon"
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="currentColor"
      aria-hidden="true"
    >
      <path :d="glyphs[glyph]" />
    </svg>
    <img
      v-else-if="btnIcon"
      :src="btnIcon.src"
      :srcset="btnIcon.srcset"
      alt=""
      class="win-button__icon"
      draggable="false"
    />
    <span v-if="slots.default" class="win-button__text">
      <slot />
    </span>
  </button>
</template>

<script setup lang="ts">
  import { computed, inject, ref, useSlots } from 'vue';
  import { UI_ICON_RESOLVER_KEY, type UiIcon } from '@ui/types.ts';

  const glyphs = {
    play: 'M3 3L12 7.5L3 12z',
    stop: 'M4 4h8v8H4z',
  };

  const slots = useSlots();
  const resolveIcon = inject(UI_ICON_RESOLVER_KEY, undefined);
  const buttonEl = ref<HTMLButtonElement | null>(null);

  const props = withDefaults(
    defineProps<{
      disabled?: boolean;
      glyph?: keyof typeof glyphs;
      icon?: string | UiIcon;
      primary?: boolean;
      block?: boolean;
      compact?: boolean;
      active?: boolean;
      type?: 'button' | 'submit' | 'reset';
    }>(),
    {
      disabled: false,
      icon: '',
      primary: false,
      block: false,
      compact: false,
      active: false,
      type: 'button',
    },
  );

  const btnIcon = computed<UiIcon | undefined>(() => {
    if (!props.icon) {
      return undefined;
    }
    if (typeof props.icon === 'string') {
      return resolveIcon?.(props.icon);
    }
    return props.icon;
  });

  const emit = defineEmits<{
    click: [event: MouseEvent];
  }>();

  defineExpose({
    focus: () => buttonEl.value?.focus(),
  });
</script>

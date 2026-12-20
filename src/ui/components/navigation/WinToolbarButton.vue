<template>
  <button
    ref="buttonEl"
    :type="type"
    class="win-toolbar__button"
    :class="{ 'is-active': active }"
    :disabled="disabled"
    :aria-pressed="active ? 'true' : undefined"
    @click="emit('click', $event)"
  >
    <win-icon v-if="icon" :icon="icon" :size="iconSize" class="win-toolbar__icon" />
    <span v-if="slots.default" class="win-toolbar__label">
      <slot />
    </span>
  </button>
</template>

<script setup lang="ts">
  import { ref, useSlots } from 'vue';
  import WinIcon from '@ui/components/data/WinIcon.vue';
  import type { UiIcon } from '@ui/types.ts';

  const slots = useSlots();
  const buttonEl = ref<HTMLButtonElement | null>(null);

  withDefaults(
    defineProps<{
      icon?: string | UiIcon;
      iconSize?: number;
      active?: boolean;
      disabled?: boolean;
      type?: 'button' | 'submit' | 'reset';
    }>(),
    {
      iconSize: 16,
      active: false,
      disabled: false,
      type: 'button',
    },
  );

  const emit = defineEmits<{
    click: [event: MouseEvent];
  }>();

  defineExpose({
    focus: () => buttonEl.value?.focus(),
  });
</script>

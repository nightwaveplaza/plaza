<template>
  <input
    ref="inputEl"
    v-model="model"
    class="win-input"
    :class="{
      'win-input--block': block,
      'win-input--center': align === 'center',
      'win-input--right': align === 'right',
    }"
    :type="type"
    :disabled="disabled"
    :readonly="readonly"
    @keydown="onKeydown"
    @change="emit('change', $event)"
  />
</template>

<script setup lang="ts" generic="T extends string | number = string">
  import { ref } from 'vue';
  import { allowNumbersOnly } from '@ui/utils/keyboard.ts';

  const model = defineModel<T>();

  const props = withDefaults(
    defineProps<{
      type?: 'text' | 'password' | 'email' | 'number' | 'search';
      block?: boolean;
      numeric?: boolean;
      align?: 'left' | 'center' | 'right';
      disabled?: boolean;
      readonly?: boolean;
    }>(),
    {
      type: 'text',
      block: true,
      numeric: false,
      align: 'left',
      disabled: false,
      readonly: false,
    },
  );

  const emit = defineEmits<{
    keydown: [event: KeyboardEvent];
    change: [event: Event];
  }>();

  const inputEl = ref<HTMLInputElement | null>(null);

  function onKeydown(event: KeyboardEvent): void {
    if (props.numeric) {
      allowNumbersOnly(event);
    }
    emit('keydown', event);
  }

  defineExpose({
    inputEl,
    focus: () => inputEl.value?.focus(),
  });
</script>

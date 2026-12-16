<template>
  <div class="win-select" :class="{ 'win-select--disabled': disabled }">
    <select
      :id="id"
      v-model="model"
      :disabled="disabled"
      :aria-label="ariaLabel"
      @change="emit('change', $event)"
    >
      <slot>
        <option v-for="option in options" :key="option.value" :value="option.value">
          {{ option.label }}
        </option>
      </slot>
    </select>
  </div>
</template>

<script setup lang="ts" generic="T extends string | number = string">
  import type { UiSelectOption } from '@ui/types.ts';

  const model = defineModel<T>();

  withDefaults(
    defineProps<{
      id?: string;
      ariaLabel?: string;
      options?: UiSelectOption<T>[];
      disabled?: boolean;
    }>(),
    {
      id: undefined,
      ariaLabel: undefined,
      options: () => [],
      disabled: false,
    },
  );

  const emit = defineEmits<{
    change: [event: Event];
  }>();
</script>

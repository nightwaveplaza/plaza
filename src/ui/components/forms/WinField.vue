<template>
  <div
    class="win-field"
    :class="{
      'win-field--horizontal': layout === 'horizontal',
      'win-field--stack-mobile': layout === 'horizontal' && stackMobile,
    }"
    :style="fieldStyle"
  >
    <label
      v-if="label || slots.label"
      :for="forId"
      class="win-field__label"
      :class="{ 'win-field__label--mnemonic': mnemonic }"
    >
      <slot name="label">{{ label }}</slot>
    </label>
    <div class="win-field__control">
      <slot />
    </div>
  </div>
</template>

<script setup lang="ts">
  import { computed, useSlots } from 'vue';

  const slots = useSlots();

  const props = withDefaults(
    defineProps<{
      label?: string;
      forId?: string;
      layout?: 'vertical' | 'horizontal';
      labelWidth?: string;
      stackMobile?: boolean;
      mnemonic?: boolean;
    }>(),
    {
      label: '',
      forId: undefined,
      layout: 'vertical',
      labelWidth: '40%',
      stackMobile: true,
      mnemonic: false,
    },
  );

  const fieldStyle = computed<Record<string, string> | undefined>(() => {
    if (props.layout !== 'horizontal') {
      return undefined;
    }
    return {
      '--win-field-label-width': props.labelWidth,
    };
  });
</script>

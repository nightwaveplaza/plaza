<template>
  <label class="win-checkbox" :class="{ 'win-checkbox--disabled': disabled }">
    <input v-model="checked" type="checkbox" :disabled="disabled" />
    <span class="checkmark"></span>
    <span class="label-text"><slot /></span>
  </label>
</template>

<script setup lang="ts">
  withDefaults(
    defineProps<{
      disabled?: boolean;
    }>(),
    {
      disabled: false,
    },
  );

  const checked = defineModel<boolean>();
</script>

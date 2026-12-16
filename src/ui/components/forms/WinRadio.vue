<template>
  <label class="win-radio" :class="{ 'win-radio--disabled': disabled }">
    <input v-model="model" type="radio" :name="name" :value="value" :disabled="disabled" />
    <span class="win-radio__dot" aria-hidden="true">
      <svg
        class="win-radio__svg"
        viewBox="0 0 12 12"
        width="12"
        height="12"
        shape-rendering="crispEdges"
      >
        <path class="win-radio__fill" d="M4 2h4v8H4zM3 3h6v6H3zM2 4h8v4H2z" />
        <path
          class="win-radio__border-tl"
          d="M4 0h4v1H4zM2 1h2v1H2zM8 1h2v1H8zM1 2h1v2H1zM0 4h1v4H0zM1 8h1v2H1z"
        />
        <path
          class="win-radio__shadow-tl"
          d="M4 1h4v1H4zM2 2h2v1H2zM8 2h1v1H8zM2 3h1v1H2zM1 4h1v4H1zM2 8h1v1H2z"
        />
        <path
          class="win-radio__border-br"
          d="M10 2h1v2h-1zM11 4h1v4h-1zM10 8h1v2h-1zM8 10h2v1H8zM2 10h2v1H2zM4 11h4v1H4z"
        />
        <path
          class="win-radio__shadow-br"
          d="M9 2h1v2H9zM10 4h1v4h-1zM9 8h1v2H9zM8 9h1v1H8zM2 9h2v1H2zM4 10h4v1H4z"
        />
        <path class="win-radio__mark" d="M5 4h2v4H5zM4 5h4v2H4z" />
      </svg>
    </span>
    <span class="label-text"><slot /></span>
  </label>
</template>

<script setup lang="ts" generic="T extends string | number = string">
  const model = defineModel<T>();

  withDefaults(
    defineProps<{
      value: T;
      name?: string;
      disabled?: boolean;
    }>(),
    {
      name: undefined,
      disabled: false,
    },
  );
</script>

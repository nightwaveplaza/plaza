<template>
  <button class="win-button" :disabled="disabled" @click="emit('click', $event)">
    <img
      v-if="btnIcon"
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
  import { computed, inject, useSlots } from 'vue';
  import { UI_ICON_RESOLVER_KEY, type UiIcon } from '@ui/types.ts';

  const slots = useSlots();
  const resolveIcon = inject(UI_ICON_RESOLVER_KEY, undefined);

  const props = withDefaults(
    defineProps<{
      disabled?: boolean;
      icon?: string | UiIcon;
    }>(),
    {
      disabled: false,
      icon: '',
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
</script>

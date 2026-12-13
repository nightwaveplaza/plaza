<template>
  <img
    v-if="resolvedIcon"
    :src="resolvedIcon.src"
    :srcset="resolvedIcon.srcset"
    :width="size"
    :height="size"
    class="win-icon"
    :class="{ 'win-pixelated': pixelated }"
    :alt="alt"
    draggable="false"
  />
</template>

<script setup lang="ts">
  import { computed, inject } from 'vue';
  import { UI_ICON_RESOLVER_KEY, type UiIcon } from '@ui/types.ts';

  const resolveIcon = inject(UI_ICON_RESOLVER_KEY, undefined);

  const props = withDefaults(
    defineProps<{
      icon?: string | UiIcon;
      src?: string;
      srcset?: string;
      size?: number;
      pixelated?: boolean;
      alt?: string;
    }>(),
    {
      pixelated: false,
      alt: '',
    },
  );

  const resolvedIcon = computed<UiIcon | undefined>(() => {
    if (props.icon) {
      return typeof props.icon === 'string' ? resolveIcon?.(props.icon) : props.icon;
    }
    if (props.src) {
      return { src: props.src, srcset: props.srcset };
    }
    return undefined;
  });
</script>

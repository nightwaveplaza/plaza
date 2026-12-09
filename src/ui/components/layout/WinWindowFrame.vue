<template>
  <div ref="rootEl" class="win-window">
    <div class="inner" :class="{ 'inner--fill': fillHeight }">
      <div
        class="win-window__header"
        :class="{ inactive: !active }"
        @pointerdown.stop="emit('headerPointerdown', $event)"
      >
        <img
          v-if="icon"
          :src="icon.src"
          :srcset="icon.srcset"
          width="16"
          height="16"
          alt="icon"
        />
        {{ title }}
        <div v-if="showMinimize || showMaximize || showClose" class="buttons">
          <WinButton v-if="showMinimize" compact class="button-minimize" @click="emit('minimize')">
            <span />
          </WinButton>
          <WinButton v-if="showMaximize" compact class="button-maximize" @click="emit('maximize')">
            <span />
          </WinButton>
          <WinButton v-if="showClose" compact class="button-close" @click="emit('close')">
            <span />
          </WinButton>
        </div>
      </div>

      <slot />
    </div>
  </div>
</template>

<script setup lang="ts">
  import { ref } from 'vue';
  import WinButton from '@ui/components/forms/WinButton.vue';
  import type { UiIcon } from '@ui/types.ts';

  withDefaults(
    defineProps<{
      title?: string;
      icon?: UiIcon;
      active?: boolean;
      fillHeight?: boolean;
      showMinimize?: boolean;
      showMaximize?: boolean;
      showClose?: boolean;
    }>(),
    {
      title: '',
      icon: undefined,
      active: true,
      fillHeight: false,
      showMinimize: true,
      showMaximize: false,
      showClose: true,
    },
  );

  const emit = defineEmits<{
    headerPointerdown: [event: PointerEvent];
    minimize: [];
    maximize: [];
    close: [];
  }>();

  const rootEl = ref<HTMLDivElement | null>(null);

  defineExpose({
    rootEl,
  });
</script>

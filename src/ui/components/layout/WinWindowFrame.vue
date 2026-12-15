<template>
  <div ref="rootEl" class="win-window" :class="{ 'win-window--resizable': resizable }">
    <div class="inner" :class="{ 'inner--fill': fillHeight }">
      <div
        class="win-window__header"
        :class="{ inactive: !active }"
        @pointerdown.stop="emit('headerPointerdown', $event)"
      >
        <img
          v-if="icon"
          class="win-window__icon"
          :src="icon.src"
          :srcset="icon.srcset"
          width="16"
          height="16"
          alt="icon"
        />
        <span class="win-window__title">{{ title }}</span>
        <div v-if="showMinimize || showMaximize || showClose" class="buttons">
          <WinButton v-if="showMinimize" compact class="button-minimize" @click="emit('minimize')">
            <span />
          </WinButton>
          <WinButton
            v-if="showMaximize"
            compact
            class="button-maximize"
            :class="{ 'is-maximized': maximized }"
            @click="emit('maximize')"
          >
            <span />
          </WinButton>
          <WinButton v-if="showClose" compact class="button-close" @click="emit('close')">
            <span />
          </WinButton>
        </div>
      </div>

      <slot />
    </div>

    <template v-if="resizable">
      <div
        v-for="dir in resizeDirections"
        :key="dir"
        class="win-window__resize-handle"
        :class="`win-window__resize-handle--${dir}`"
        @pointerdown.stop="emit('resizePointerdown', dir, $event)"
      />
    </template>
  </div>
</template>

<script setup lang="ts">
  import { ref } from 'vue';
  import WinButton from '@ui/components/forms/WinButton.vue';
  import type { UiIcon, UiResizeDirection } from '@ui/types.ts';

  const resizeDirections: UiResizeDirection[] = ['n', 's', 'e', 'w', 'ne', 'nw', 'se', 'sw'];

  withDefaults(
    defineProps<{
      title?: string;
      icon?: UiIcon;
      active?: boolean;
      fillHeight?: boolean;
      resizable?: boolean;
      showMinimize?: boolean;
      showMaximize?: boolean;
      showClose?: boolean;
      maximized?: boolean;
    }>(),
    {
      title: '',
      icon: undefined,
      active: true,
      fillHeight: false,
      resizable: false,
      showMinimize: true,
      showMaximize: false,
      showClose: true,
      maximized: false,
    },
  );

  const emit = defineEmits<{
    headerPointerdown: [event: PointerEvent];
    resizePointerdown: [direction: UiResizeDirection, event: PointerEvent];
    minimize: [];
    maximize: [];
    close: [];
  }>();

  const rootEl = ref<HTMLDivElement | null>(null);

  defineExpose({
    rootEl,
  });
</script>

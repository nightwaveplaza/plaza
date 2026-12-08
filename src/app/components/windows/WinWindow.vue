<template>
  <win-window-frame
    v-show="!windowState.isMinimized"
    :id="'window-' + id"
    ref="frameRef"
    :style="style"
    :class="{ 'window-alert': windowState.isAlert }"
    :title="windowTitle"
    :icon="windowIcon"
    :active="isActive"
    :fill-height="Boolean(windowState.height)"
    :show-minimize="showMinimizeButton"
    :show-maximize="showMaximizeButton"
    :show-close="showCloseButton"
    @mousedown="pullUp"
    @header-pointerdown="handleDragStart"
    @minimize="minimize"
    @maximize="toggleFullScreen"
    @close="close"
  >
    <component :is="props.component" />
  </win-window-frame>
</template>

<script setup lang="ts">
  import {
    computed,
    type CSSProperties,
    onMounted,
    provide,
    type Ref,
    ref,
    toRef,
    watch,
  } from 'vue';
  import type WinWindowFrame from '@ui/components/layout/WinWindowFrame.vue';
  import { useWindows } from '@app/composables/useWindows.ts';
  import { useDraggableWindow } from '@app/composables/useDraggableWindow.ts';
  import { useI18n } from 'vue-i18n';
  import { WindowHeaderButtons, type WindowState } from '@app/types';
  import { getWindowIcon } from '@app/utils/icons';
  import { useFullscreen } from '@app/composables/useFullscreen.ts';
  import { useEventListener } from '@vueuse/core';

  const emit = defineEmits(['closed']);
  const {
    openedWindows,
    activeWindow,
    pullUp: pullUpWindow,
    minimizeWindow,
    closeWindow,
  } = useWindows();
  const { isFullscreenEnabled, requestFullscreen } = useFullscreen();

  const { t } = useI18n();

  const props = defineProps<{
    id: string;
    component: string;
  }>();

  provide('windowId', toRef(props, 'id'));

  const frameRef = ref<InstanceType<typeof WinWindowFrame> | null>(null);
  const windowRef = ref<HTMLElement | null>(null);

  watch(
    () => frameRef.value?.rootEl ?? null,
    el => {
      windowRef.value = el;
    },
    { flush: 'sync' },
  );

  const { handleDragStart } = useDraggableWindow(windowRef, props.id);

  const windowState: Ref<WindowState> = computed(() => {
    return openedWindows.value[props.id]!;
  });

  const style = computed<CSSProperties>(() => ({
    zIndex: windowState.value.zIndex,
    position: 'absolute',
    left: `${windowState.value.x}px`,
    top: `${windowState.value.y}px`,
    transform: '',
    width: `${windowState.value.width}px`,
    maxWidth:
      windowState.value.width > 0 && windowState.value.width <= 320
        ? `${windowState.value.width}px`
        : 'none',
    maxHeight: windowState.value.height ? `${windowState.value.height}px` : 'none',
    height: windowState.value.height ? `${actualHeight.value}px` : 'auto',
  }));

  const isActive = computed(() => activeWindow.value === props.id);
  const actualHeight = ref(windowState.value.height ?? 0);

  const windowTitle = computed(() => {
    const { title, titleKey } = windowState.value;
    return title ? title : titleKey ? t(titleKey) : ' ';
  });

  const showMinimizeButton = computed(() => {
    return (
      windowState.value.headerButtons === undefined ||
      windowState.value.headerButtons?.includes(WindowHeaderButtons.BTN_MINIMIZE)
    );
  });

  const showMaximizeButton = computed(() => {
    return (
      windowState.value.headerButtons?.includes(WindowHeaderButtons.BTN_MAXIMIZE) &&
      isFullscreenEnabled
    );
  });

  const showCloseButton = computed(() => {
    return (
      windowState.value.headerButtons === undefined ||
      windowState.value.headerButtons?.includes(WindowHeaderButtons.BTN_CLOSE)
    );
  });

  const windowIcon = computed(() => getWindowIcon(windowState.value));

  function toggleFullScreen(): void {
    requestFullscreen();
  }

  function pullUp(): void {
    pullUpWindow(props.id);
  }

  function minimize(): void {
    minimizeWindow(props.id);
  }

  function close(): void {
    emit('closed');
    closeWindow(props.id);
  }

  const calculateHeight = (): void => {
    if (!windowState.value.height) return;

    const viewportH = window.visualViewport?.height ?? window.innerHeight;
    const availableSpace = viewportH - 28 - 30; // taskbar height + paddings
    const maxAllowedHeight = Math.max(40, availableSpace);

    actualHeight.value = Math.min(windowState.value.height, maxAllowedHeight);
  };

  onMounted(() => {
    calculateHeight();
  });

  useEventListener(window, 'resize', calculateHeight);
  if (window.visualViewport) {
    useEventListener(window.visualViewport, 'resize', calculateHeight);
  }

  defineExpose({
    close,
    pullUp,
  });
</script>

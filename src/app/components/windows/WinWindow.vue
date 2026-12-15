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
    :resizable="canResize"
    :show-minimize="showMinimizeButton"
    :show-maximize="showMaximizeButton"
    :show-close="showCloseButton"
    :maximized="fullscreen.isFullscreen.value"
    @pointerdown="pullUp"
    @header-pointerdown="handleDragStart"
    @resize-pointerdown="handleResizeStart"
    @minimize="minimize"
    @maximize="toggleFullScreen"
    @close="close"
  >
    <component :is="props.component" />
  </win-window-frame>
</template>

<script setup lang="ts">
  import { computed, type CSSProperties, provide, type Ref, ref, toRef, watch } from 'vue';
  import type WinWindowFrame from '@ui/components/layout/WinWindowFrame.vue';
  import { useWindows } from '@app/composables/useWindows.ts';
  import { useWindowGeometry } from '@app/composables/useWindowGeometry.ts';
  import { useI18n } from 'vue-i18n';
  import { WindowHeaderButtons, type WindowState } from '@app/types';
  import { getWindowIcon } from '@app/utils/icons';
  import { usePlatform } from '@app/platform/index.ts';

  const emit = defineEmits(['closed']);
  const {
    openedWindows,
    activeWindow,
    pullUp: pullUpWindow,
    minimizeWindow,
    closeWindow,
  } = useWindows();
  const { fullscreen } = usePlatform();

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

  const { canResize, renderedWidth, renderedHeight, handleDragStart, handleResizeStart } =
    useWindowGeometry(windowRef, props.id);

  const windowState: Ref<WindowState> = computed(() => {
    return openedWindows.value[props.id]!;
  });

  const style = computed<CSSProperties>(() => ({
    zIndex: windowState.value.zIndex,
    position: 'absolute',
    left: `${windowState.value.x}px`,
    top: `${windowState.value.y}px`,
    width: `${renderedWidth.value}px`,
    height: renderedHeight.value !== undefined ? `${renderedHeight.value}px` : 'auto',
  }));

  const isActive = computed(() => activeWindow.value === props.id);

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
      fullscreen.supported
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
    fullscreen.toggle();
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

  defineExpose({
    close,
    pullUp,
  });
</script>

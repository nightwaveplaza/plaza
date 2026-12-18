import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch, type Ref } from 'vue';
import { useEventListener, useMediaQuery } from '@vueuse/core';
import type { UiResizeDirection } from '@ui/types.ts';
import { useWindows } from '@app/composables/useWindows.ts';
import { usePlatform } from '@app/platform/index.ts';
import { useWorkArea } from '@app/composables/useWorkArea.ts';
import type { WindowBounds } from '@app/types';

const SNAP_SIZE = 5;
const DOUBLE_CLICK_DELAY = 300;
const DOUBLE_CLICK_DISTANCE = 6;
const DRAG_MOVE_THRESHOLD = 4;
const MOBILE_BREAKPOINT = 500;
const MOBILE_VERTICAL_MARGIN = 24;
const DEFAULT_MIN_WIDTH = 200;
const DEFAULT_MIN_HEIGHT = 150;
const RESIZING_CLASS = 'is-window-resizing';

const RESIZE_CURSORS: Record<UiResizeDirection, string> = {
  n: 'ns-resize',
  s: 'ns-resize',
  e: 'ew-resize',
  w: 'ew-resize',
  ne: 'nesw-resize',
  sw: 'nesw-resize',
  nw: 'nwse-resize',
  se: 'nwse-resize',
};

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

const isCoarsePointer = useMediaQuery('(pointer: coarse)');

export function useWindowGeometry(windowRef: Ref<HTMLElement | null>, winId: string) {
  const { openedWindows, pullUp, setBounds, moveTo } = useWindows();
  const { features } = usePlatform();
  const { workArea, refreshWorkArea } = useWorkArea();

  const isDragging = ref(false);
  const isResizing = ref(false);
  const isCentered = ref(true);

  const canResize = computed(() =>
    Boolean(
      features.windowResize && openedWindows.value[winId]?.resizable && !isCoarsePointer.value,
    ),
  );

  const renderedWidth = computed(() => {
    const state = openedWindows.value[winId];
    if (!state) return 0;

    const area = workArea.value;
    if (!canResize.value && area.width <= MOBILE_BREAKPOINT) {
      return Math.min(state.width, Math.floor(area.width * 0.9));
    }
    return Math.min(state.width, area.width);
  });

  const renderedHeight = computed<number | undefined>(() => {
    const state = openedWindows.value[winId];
    if (!state || !state.height) return undefined;

    const area = workArea.value;
    const maxH =
      !canResize.value && area.width <= MOBILE_BREAKPOINT
        ? Math.max(40, area.height - MOBILE_VERTICAL_MARGIN)
        : Math.max(40, area.height);
    return Math.min(state.height, maxH);
  });

  let startX = 0;
  let startY = 0;
  let winStartX = 0;
  let winStartY = 0;
  let lastPointerDownTime = 0;
  let lastPointerDownX = 0;
  let lastPointerDownY = 0;
  let dragMoved = false;
  let dragCapturedEl: HTMLElement | null = null;

  let resizeStartX = 0;
  let resizeStartY = 0;
  let winStartW = 0;
  let winStartH = 0;
  let resizeDir: UiResizeDirection = 'se';
  let latestPointerX = 0;
  let latestPointerY = 0;
  let rafId: number | null = null;
  let resizeCapturedEl: HTMLElement | null = null;

  const isWindowVisible = (el: HTMLElement | null): el is HTMLElement => {
    const winState = openedWindows.value[winId];
    if (!el || !winState || winState.isMinimized) return false;
    if (el.offsetParent === null) return false;
    return el.offsetWidth > 0 || el.offsetHeight > 0;
  };

  const centerWindow = (): void => {
    if (!isWindowVisible(windowRef.value)) return;

    const el = windowRef.value;
    const area = workArea.value;
    const nextX = Math.max(area.left, Math.round(area.left + (area.width - el.offsetWidth) / 2));
    const nextY = Math.max(area.top, Math.round(area.top + (area.height - el.offsetHeight) / 2));

    moveTo(winId, nextX, nextY);
    isCentered.value = true;
  };

  const clampToBounds = (): void => {
    if (!isWindowVisible(windowRef.value)) return;

    const winState = openedWindows.value[winId];
    if (!winState) return;

    const area = workArea.value;
    const rect = windowRef.value.getBoundingClientRect();
    const maxX = Math.max(area.left, area.right - rect.width);
    const maxY = Math.max(area.top, area.bottom - rect.height);

    const nextX = Math.round(clamp(winState.x, area.left, maxX));
    const nextY = Math.round(clamp(winState.y, area.top, maxY));

    if (nextX !== winState.x || nextY !== winState.y) {
      moveTo(winId, nextX, nextY);
    }
  };

  const handleDragStart = (e: PointerEvent): void => {
    if (isResizing.value) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;

    const target = e.target as HTMLElement | null;
    if (target?.closest('.buttons')) return;

    const winState = openedWindows.value[winId];
    if (!winState) return;

    pullUp(winId);

    const currentTime = Date.now();
    const clickDistance = Math.hypot(e.clientX - lastPointerDownX, e.clientY - lastPointerDownY);
    if (
      currentTime - lastPointerDownTime < DOUBLE_CLICK_DELAY &&
      clickDistance <= DOUBLE_CLICK_DISTANCE
    ) {
      centerWindow();
      lastPointerDownTime = 0;
      return;
    }
    lastPointerDownTime = currentTime;
    lastPointerDownX = e.clientX;
    lastPointerDownY = e.clientY;
    dragMoved = false;

    isDragging.value = true;
    startX = e.clientX;
    startY = e.clientY;
    winStartX = winState.x;
    winStartY = winState.y;

    dragCapturedEl = e.currentTarget as HTMLElement | null;
    try {
      dragCapturedEl?.setPointerCapture(e.pointerId);
    } catch {
      dragCapturedEl = null;
    }
  };

  const applyResizeFrame = (): void => {
    rafId = null;

    const winState = openedWindows.value[winId];
    if (!winState) return;

    const area = workArea.value;
    const dx = latestPointerX - resizeStartX;
    const dy = latestPointerY - resizeStartY;

    const minW = Math.min(winState.minWidth ?? DEFAULT_MIN_WIDTH, area.width);
    const minH = Math.min(winState.minHeight ?? DEFAULT_MIN_HEIGHT, area.height);
    const maxW = winState.maxWidth ? Math.min(winState.maxWidth, area.width) : area.width;
    const maxH = winState.maxHeight ? Math.min(winState.maxHeight, area.height) : area.height;

    const nextBounds: WindowBounds = {};

    if (resizeDir.includes('e')) {
      const edgeMaxW = Math.max(minW, Math.min(maxW, area.right - winStartX));
      let rawRight = winStartX + winStartW + dx;
      if (Math.abs(rawRight - area.right) < SNAP_SIZE) {
        rawRight = area.right;
      }
      nextBounds.width = Math.round(clamp(rawRight - winStartX, minW, edgeMaxW));
    } else if (resizeDir.includes('w')) {
      const anchorRight = winStartX + winStartW;
      const edgeMaxW = Math.max(minW, Math.min(maxW, anchorRight - area.left));
      let rawLeft = winStartX + dx;
      if (Math.abs(rawLeft - area.left) < SNAP_SIZE) {
        rawLeft = area.left;
      }
      const nextWidth = Math.round(clamp(anchorRight - rawLeft, minW, edgeMaxW));
      nextBounds.width = nextWidth;
      nextBounds.x = Math.round(anchorRight - nextWidth);
    }

    if (resizeDir.includes('s')) {
      const edgeMaxH = Math.max(minH, Math.min(maxH, area.bottom - winStartY));
      let rawBottom = winStartY + winStartH + dy;
      if (Math.abs(rawBottom - area.bottom) < SNAP_SIZE) {
        rawBottom = area.bottom;
      }
      nextBounds.height = Math.round(clamp(rawBottom - winStartY, minH, edgeMaxH));
    } else if (resizeDir.includes('n')) {
      const anchorBottom = winStartY + winStartH;
      const edgeMaxH = Math.max(minH, Math.min(maxH, anchorBottom - area.top));
      let rawTop = winStartY + dy;
      if (Math.abs(rawTop - area.top) < SNAP_SIZE) {
        rawTop = area.top;
      }
      const nextHeight = Math.round(clamp(anchorBottom - rawTop, minH, edgeMaxH));
      nextBounds.height = nextHeight;
      nextBounds.y = Math.round(anchorBottom - nextHeight);
    }

    setBounds(winId, nextBounds);
  };

  const cleanupResize = (pointerId?: number): void => {
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }

    if (pointerId !== undefined && resizeCapturedEl) {
      try {
        if (resizeCapturedEl.hasPointerCapture?.(pointerId)) {
          resizeCapturedEl.releasePointerCapture(pointerId);
        }
      } catch {
        // Ignore release errors when pointer was already lost
      }
    }
    resizeCapturedEl = null;

    document.documentElement.classList.remove(RESIZING_CLASS);
    document.documentElement.style.cursor = '';
    isResizing.value = false;
  };

  const handleResizeStart = (dir: UiResizeDirection, e: PointerEvent): void => {
    if (!canResize.value || isDragging.value || !windowRef.value) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;

    const winState = openedWindows.value[winId];
    if (!winState) return;

    e.preventDefault();
    pullUp(winId);
    isCentered.value = false;

    const rect = windowRef.value.getBoundingClientRect();
    resizeStartX = e.clientX;
    resizeStartY = e.clientY;
    latestPointerX = e.clientX;
    latestPointerY = e.clientY;
    winStartX = winState.x;
    winStartY = winState.y;
    winStartW = rect.width;
    winStartH = rect.height;
    resizeDir = dir;

    resizeCapturedEl = e.currentTarget as HTMLElement | null;
    try {
      resizeCapturedEl?.setPointerCapture(e.pointerId);
    } catch {
      resizeCapturedEl = null;
    }

    document.documentElement.classList.add(RESIZING_CLASS);
    document.documentElement.style.cursor = RESIZE_CURSORS[dir];
    isResizing.value = true;
  };

  const handlePointerMove = (e: PointerEvent): void => {
    if (isResizing.value) {
      e.preventDefault();
      latestPointerX = e.clientX;
      latestPointerY = e.clientY;
      if (rafId === null) {
        rafId = requestAnimationFrame(applyResizeFrame);
      }
      return;
    }

    if (!isDragging.value || !windowRef.value) return;
    e.preventDefault();

    if (!dragMoved && Math.hypot(e.clientX - startX, e.clientY - startY) > DRAG_MOVE_THRESHOLD) {
      dragMoved = true;
    }

    const area = workArea.value;
    const rect = windowRef.value.getBoundingClientRect();
    let nextX = winStartX + (e.clientX - startX);
    let nextY = winStartY + (e.clientY - startY);

    if (nextX < area.left + SNAP_SIZE) nextX = area.left;
    else if (nextX + rect.width > area.right - SNAP_SIZE) nextX = area.right - rect.width;

    if (nextY < area.top + SNAP_SIZE) nextY = area.top;
    else if (nextY + rect.height > area.bottom - SNAP_SIZE) nextY = area.bottom - rect.height;

    nextX = Math.max(area.left, Math.round(nextX));
    nextY = Math.max(area.top, Math.round(nextY));

    moveTo(winId, nextX, nextY);
    isCentered.value = false;
  };

  const stopPointer = (e: PointerEvent): void => {
    if (isResizing.value) {
      if (
        e.type === 'pointerup' &&
        (rafId !== null || e.clientX !== latestPointerX || e.clientY !== latestPointerY)
      ) {
        if (rafId !== null) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
        latestPointerX = e.clientX;
        latestPointerY = e.clientY;
        applyResizeFrame();
      }
      cleanupResize(e.pointerId);
      return;
    }

    if (!isDragging.value) return;
    isDragging.value = false;

    if (dragMoved) {
      lastPointerDownTime = 0;
      dragMoved = false;
    }

    if (dragCapturedEl) {
      try {
        if (dragCapturedEl.hasPointerCapture?.(e.pointerId)) {
          dragCapturedEl.releasePointerCapture(e.pointerId);
        }
      } catch {
        // Ignore release errors when pointer was already lost
      }
      dragCapturedEl = null;
    }

    clampToBounds();
  };

  useEventListener(window, 'pointermove', handlePointerMove, { passive: false });
  useEventListener(window, 'pointerup', stopPointer);
  useEventListener(window, 'pointercancel', stopPointer);

  const syncPosition = async (): Promise<void> => {
    if (isResizing.value) return;
    await nextTick();
    if (isCentered.value) {
      centerWindow();
    } else {
      clampToBounds();
    }
  };

  watch([workArea, canResize, () => openedWindows.value[winId]?.width], syncPosition);

  watch(
    () => openedWindows.value[winId]?.isMinimized,
    (minimized, wasMinimized) => {
      if (wasMinimized && minimized === false) {
        void syncPosition();
      }
    },
  );

  onMounted(async () => {
    await nextTick();
    refreshWorkArea();
    await nextTick();
    centerWindow();
  });

  onBeforeUnmount(() => {
    if (isResizing.value) {
      cleanupResize();
    }
  });

  return {
    isCentered,
    isDragging,
    isResizing,
    canResize,
    renderedWidth,
    renderedHeight,
    handleDragStart,
    handleResizeStart,
  };
}

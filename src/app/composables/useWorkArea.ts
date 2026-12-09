import { effectScope, nextTick, ref, watch } from 'vue';
import { useAppSettings } from '@app/composables/useAppSettings.ts';
import { usePlatform } from '@app/platform/index.ts';

export interface WorkArea {
  top: number;
  left: number;
  right: number;
  bottom: number;
  width: number;
  height: number;
}

const DEFAULT_TASKBAR_HEIGHT = 28;
const RESIZE_DEBOUNCE_MS = 150;

function readSafeTop(): number {
  const value = getComputedStyle(document.documentElement).getPropertyValue('--safe-top');
  const matches = value.match(/\d+(\.\d+)?/g);
  return matches ? Math.max(...matches.map(Number)) : 0;
}

function readTaskbarHeight(): number {
  const el = document.querySelector<HTMLElement>('.win-taskbar-wrapper');
  return el && el.offsetHeight > 0 ? el.offsetHeight : DEFAULT_TASKBAR_HEIGHT;
}

function computeWorkArea(): WorkArea {
  const { taskbarPosition } = useAppSettings();
  const viewportW = window.innerWidth;
  const viewportH = window.visualViewport ? window.visualViewport.height : window.innerHeight;
  const safeTop = readSafeTop();
  const taskbarHeight = readTaskbarHeight();

  // Taskbar wrapper already includes its edge safe-area padding
  const top = taskbarPosition.value === 'top' ? Math.max(safeTop, taskbarHeight) : safeTop;
  const bottom =
    taskbarPosition.value === 'top' ? viewportH : Math.max(top, viewportH - taskbarHeight);

  return {
    top,
    left: 0,
    right: viewportW,
    bottom,
    width: viewportW,
    height: Math.max(0, bottom - top),
  };
}

function isSameWorkArea(a: WorkArea, b: WorkArea): boolean {
  return (
    a.top === b.top &&
    a.left === b.left &&
    a.right === b.right &&
    a.bottom === b.bottom &&
    a.width === b.width &&
    a.height === b.height
  );
}

const workArea = ref<WorkArea>(computeWorkArea());
let initialized = false;
let lastViewportW = window.innerWidth;
let resizeTimer: ReturnType<typeof setTimeout> | undefined;

function refreshWorkArea(): void {
  const next = computeWorkArea();
  lastViewportW = window.innerWidth;

  if (!isSameWorkArea(workArea.value, next)) {
    workArea.value = next;
  }
}

export function useWorkArea() {
  if (!initialized) {
    const { features } = usePlatform();
    const { taskbarPosition } = useAppSettings();

    const handleViewportResize = (): void => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        if (features.orientationOnlyResize && window.innerWidth === lastViewportW) {
          return;
        }
        refreshWorkArea();
      }, RESIZE_DEBOUNCE_MS);
    };

    window.addEventListener('resize', handleViewportResize);
    if (window.visualViewport) {
      window.visualViewport.addEventListener('resize', handleViewportResize);
    }

    const scope = effectScope(true);
    scope.run(() => {
      watch(taskbarPosition, async () => {
        await nextTick();
        refreshWorkArea();
      });
    });

    initialized = true;
  }

  return {
    workArea,
    refreshWorkArea,
  };
}

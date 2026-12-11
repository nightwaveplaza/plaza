import { onBeforeUnmount, onMounted, type Ref } from 'vue';

export interface SimplebarInstance {
  recalculate(): void;
}

/**
 * Wires Win95 scrollbar step buttons and ResizeObserver recalculation for a SimpleBar container
 */
export function useSimplebarScroll(
  container: Ref<HTMLElement | null>,
  scrollbar: Ref<SimplebarInstance | null>,
  enabled: boolean,
) {
  let resizeObserver: ResizeObserver | null = null;
  let scrollTimeout: ReturnType<typeof setTimeout> | null = null;
  let scrollInterval: ReturnType<typeof setInterval> | null = null;

  function getScrollWrapper(): HTMLElement | null {
    return container.value?.querySelector<HTMLElement>('.simplebar-content-wrapper') ?? null;
  }

  function scrollByStep(dir: -1 | 1, amount: number): void {
    const wrapper = getScrollWrapper();
    if (wrapper) {
      wrapper.scrollTop += dir * amount;
    }
  }

  function stopScroll(): void {
    if (scrollTimeout !== null) {
      clearTimeout(scrollTimeout);
      scrollTimeout = null;
    }
    if (scrollInterval !== null) {
      clearInterval(scrollInterval);
      scrollInterval = null;
    }
  }

  function startScroll(dir: -1 | 1): void {
    stopScroll();
    scrollByStep(dir, 32);
    scrollTimeout = setTimeout(() => {
      scrollInterval = setInterval(() => {
        scrollByStep(dir, 24);
      }, 50);
    }, 300);
  }

  function recalculate(): void {
    scrollbar.value?.recalculate();
  }

  function scrollTop(): void {
    const wrapper = getScrollWrapper();
    if (wrapper) {
      wrapper.scrollTop = 0;
    }
    recalculate();
  }

  onMounted(() => {
    if (enabled && container.value && typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(() => {
        recalculate();
      });
      resizeObserver.observe(container.value);
      const content = container.value.querySelector<HTMLElement>('.simplebar-content');
      if (content) {
        resizeObserver.observe(content);
      }
    }
  });

  onBeforeUnmount(() => {
    stopScroll();
    resizeObserver?.disconnect();
    resizeObserver = null;
  });

  return {
    startScroll,
    stopScroll,
    recalculate,
    scrollTop,
  };
}

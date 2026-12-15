import { useEventListener } from '@vueuse/core';
import { useWindows } from '@app/composables/useWindows.ts';
import { useStartMenu } from '@app/composables/useStartMenu.ts';
import { WindowHeaderButtons } from '@app/types';

const INTERACTIVE_TAGS = new Set(['BUTTON', 'A', 'INPUT', 'TEXTAREA', 'SELECT']);

export function useWindowKeyboard(): void {
  const { openedWindows, activeWindow, closeWindow } = useWindows();
  const { isOpen: isStartMenuOpen, closeMenu } = useStartMenu();

  function handleKeyDown(e: KeyboardEvent): void {
    if (e.defaultPrevented) {
      return;
    }

    if (e.key === 'Escape') {
      if (isStartMenuOpen.value) {
        closeMenu();
        e.preventDefault();
        return;
      }

      const activeId = activeWindow.value;
      const winState = openedWindows.value[activeId];
      if (!winState || winState.isMinimized) {
        return;
      }

      const canClose =
        winState.headerButtons === undefined ||
        winState.headerButtons.includes(WindowHeaderButtons.BTN_CLOSE);

      if (canClose) {
        closeWindow(activeId);
        e.preventDefault();
      }
      return;
    }

    if (e.key === 'Enter') {
      const activeId = activeWindow.value;
      const winState = openedWindows.value[activeId];
      if (!winState?.isAlert || winState.isMinimized) {
        return;
      }

      const activeTag = document.activeElement?.tagName ?? '';
      if (!INTERACTIVE_TAGS.has(activeTag)) {
        closeWindow(activeId);
        e.preventDefault();
      }
    }
  }

  useEventListener(window, 'keydown', handleKeyDown);
}

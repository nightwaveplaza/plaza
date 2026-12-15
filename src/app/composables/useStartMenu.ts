import { ref } from 'vue';
import { useWindows } from '@app/composables/useWindows.ts';

const isOpen = ref(false);

export function useStartMenu() {
  const { clearActiveWindow } = useWindows();

  const toggleMenu = () => {
    if (isOpen.value) {
      closeMenu();
    } else {
      openMenu();
    }
  };

  const closeMenu = () => {
    if (isOpen.value) isOpen.value = false;
  };

  const openMenu = () => {
    if (!isOpen.value) {
      isOpen.value = true;
      clearActiveWindow();
    }
  };

  return {
    isOpen,
    toggleMenu,
    closeMenu,
    openMenu,
  };
}

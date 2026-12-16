import { useAppSettings } from '@app/composables/useAppSettings.ts';
import { getThemeMetaColor } from '@app/utils/themes.ts';
import { onMounted, watch } from 'vue';

export function useThemeColor(): void {
  const { theme } = useAppSettings();

  const setThemeColor = (): void => {
    const color = getThemeMetaColor(theme.value);
    if (color) {
      document.querySelector('meta[name="theme-color"]')?.setAttribute('content', color);
    }
  };

  watch(
    () => theme.value,
    () => setThemeColor(),
  );
  onMounted(() => setThemeColor());
}

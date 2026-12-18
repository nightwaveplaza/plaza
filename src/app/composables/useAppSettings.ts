import _locales from '@locales/_locales.ts';
import { computed } from 'vue';
import { useLocalStorage } from '@vueuse/core';
import { DEFAULT_THEME, getThemeAttr, type ThemeId } from '@app/utils/themes.ts';

export type TaskbarPosition = 'top' | 'bottom';

enum PrefKeys {
  THEME = 'theme',
  LANGUAGE = 'language',
  LOW_QUALITY = 'low_quality',
  TASKBAR_POSITION = 'taskbar_position',
  USE_HLS = 'use_hls',
  VISUALIZER = 'visualizer',
  SHOW_COVER = 'show_cover',
  COMPACT_PLAYER = 'compact_player',
}

function getDefaultLocale(): string {
  const userLocale = window.navigator.language.toLowerCase();

  const localeAliases: Record<string, string> = {
    'zh-hant': 'zh-TW',
    'zh-hk': 'zh-TW',
    'zh-mo': 'zh-TW',
    'zh-hans': 'zh-CN',
    'zh-sg': 'zh-CN',
  };

  const alias = localeAliases[userLocale];
  if (alias) {
    return alias;
  }

  const availableLocales = Object.keys(_locales);
  const exactMatch = availableLocales.find(l => l.toLowerCase() === userLocale);
  if (exactMatch) return exactMatch;

  const langShort = userLocale.slice(0, 2);

  if (langShort === 'zh') return 'zh-CN';

  const fallbackLocale = availableLocales.find(l => l.toLowerCase().startsWith(langShort + '-'));
  if (fallbackLocale) return fallbackLocale;

  return 'en-US';
}

const theme = useLocalStorage<ThemeId>(PrefKeys.THEME, DEFAULT_THEME);
const language = useLocalStorage<string>(PrefKeys.LANGUAGE, getDefaultLocale());
const lowQuality = useLocalStorage<boolean>(PrefKeys.LOW_QUALITY, false);
const taskbarPosition = useLocalStorage<TaskbarPosition>(PrefKeys.TASKBAR_POSITION, 'bottom');
const useHls = useLocalStorage<boolean>(PrefKeys.USE_HLS, true);
const visualizer = useLocalStorage<boolean>(PrefKeys.VISUALIZER, true);
const showCover = useLocalStorage<boolean>(PrefKeys.SHOW_COVER, true);
const compactPlayer = useLocalStorage<boolean>(PrefKeys.COMPACT_PLAYER, false);

const themeName = computed(() => getThemeAttr(theme.value));

export function useAppSettings() {
  return {
    theme,
    language,
    lowQuality,
    taskbarPosition,
    useHls,
    visualizer,
    showCover,
    compactPlayer,
    themeName,
  };
}

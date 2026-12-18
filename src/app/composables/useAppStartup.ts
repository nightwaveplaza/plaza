import { onBeforeUnmount, watch } from 'vue';
import { useWindows } from '@app/composables/useWindows.ts';
import { useNewsPopup } from '@app/composables/useNewsPopup.ts';
import { usePlatform } from '@app/platform/index.ts';
import { useAppSettings } from '@app/composables/useAppSettings.ts';
import { useNowPlayingStatus } from '@app/composables/player/useNowPlayingStatus.ts';
import { loadLocale } from '@locales/_i18n.ts';
import { Win } from '@app/types';

const LOCALE_WAIT_TIMEOUT_MS = 1000;

async function waitForLocale(localeReady: Promise<void>): Promise<void> {
  let timerId: number | undefined;
  const timeout = new Promise<void>(resolve => {
    timerId = window.setTimeout(resolve, LOCALE_WAIT_TIMEOUT_MS);
  });

  try {
    await Promise.race([localeReady.catch(() => {}), timeout]);
  } finally {
    if (timerId !== undefined) {
      window.clearTimeout(timerId);
    }
  }
}

export function useAppStartup(options?: { onPlayerOpen?: () => void }) {
  const { openWindow, closeWindow } = useWindows();
  const { openNewsIfUpdated } = useNewsPopup();
  const { auth } = usePlatform();
  const { language } = useAppSettings();
  const { song } = useNowPlayingStatus();

  let hasOpenedPlayer = false;
  let isUnmounted = false;
  let stopSongWatch: (() => void) | undefined;

  function startStartup(): void {
    openWindow(Win.LOADING);
    const localeReady = loadLocale(language.value);
    void auth.restoreSession();

    stopSongWatch = watch(
      () => song.id,
      async id => {
        if (!id || hasOpenedPlayer) {
          return;
        }
        hasOpenedPlayer = true;
        stopSongWatch?.();

        await waitForLocale(localeReady);
        if (isUnmounted) {
          return;
        }

        openWindow(Win.PLAYER);
        closeWindow(Win.LOADING);
        openNewsIfUpdated();
        options?.onPlayerOpen?.();
      },
      { immediate: true },
    );

    if (hasOpenedPlayer) {
      stopSongWatch();
    }
  }

  onBeforeUnmount(() => {
    isUnmounted = true;
    stopSongWatch?.();
  });

  return { startStartup };
}

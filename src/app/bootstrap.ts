import 'altcha';
import { createApp, h, watch, type App, type Component, type Plugin } from 'vue';
import { i18n } from '@locales/_i18n.ts';
import plazaUi from '@ui/index.ts';
import { getIcon } from '@app/utils/icons.ts';
import plazaExtraComponents from '@app/components/extra';
import plazaPlayer from '@app/components/player';
import plazaWindows from '@app/components/windows';
import { useAppSettings } from '@app/composables/useAppSettings.ts';

export function createPlazaApp(rootComponent: Component, platform: Plugin): App {
  $altcha.defaults.set({
    challenge: 'https://api.plaza.one/altcha-challenge',
    debug: true,
    hideLogo: true,
    auto: 'onload',
  });

  // Fix button active state on iOS
  if ('ontouchstart' in document.documentElement) {
    document.body.addEventListener('touchstart', () => {}, { passive: true });
  }

  const { language } = useAppSettings();
  watch(
    language,
    value => {
      if (value) {
        i18n.global.locale.value = value as typeof i18n.global.locale.value;
      }
    },
    { immediate: true, flush: 'sync' },
  );

  const app = createApp({
    render: () => h(rootComponent),
  });

  app.use(i18n);
  app.use(plazaUi, { resolveIcon: getIcon });
  app.use(plazaExtraComponents);
  app.use(plazaPlayer);
  app.use(plazaWindows);
  app.use(platform);

  app.component('App', rootComponent);

  return app;
}

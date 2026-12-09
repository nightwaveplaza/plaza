import '@mobile/styles/dist.scss';
import '@ui/styles/ui.scss';
import '@mobile/styles/app.scss';

import 'altcha';
import { createApp, h } from 'vue';
import plazaUi from '@ui/index.ts';
import { getIcon } from '@app/utils/icons.ts';
import plazaExtraComponents from '@app/components/extra';
import plazaPlayer from '@app/components/player';
import plazaWindows from '@app/components/windows';
import platform from '@mobile/platform.ts';
import App from '@mobile/App.vue';
import { i18n } from '@locales/_i18n.ts';

$altcha.defaults.set({
  challenge: 'https://api.plaza.one/altcha-challenge',
  debug: true,
  hideLogo: true,
  auto: 'onload',
});

const app = createApp({
  render: () => h(App),
});

// Fix button active state on iOS
if ('ontouchstart' in document.documentElement) {
  document.body.addEventListener('touchstart', () => {}, { passive: true });
}

app.use(i18n);

app.use(plazaUi, { resolveIcon: getIcon });
app.use(plazaExtraComponents);
app.use(plazaPlayer);
app.use(plazaWindows);
app.use(platform);

app.component('app', App);
app.mount('#app');

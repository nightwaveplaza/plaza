import '@app/styles/dist.scss';
import '@ui/styles/ui.scss';
import '@app/styles/app.scss';

import 'altcha';
import { createApp, h } from 'vue';
import { router } from '@app/router';
import { i18n } from '@locales/_i18n';
import plazaUi from '@ui/index.ts';
import { getIcon } from '@app/utils/icons.ts';
import plazaExtraComponents from '@app/components/extra';
import plazaPlayer from '@app/components/player';
import plazaWindows from '@app/components/windows';
import platform from '@app/platform/web.ts';
import App from '@app/views/App.vue';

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

const app = createApp({
  render: () => h(App),
});

app.use(router);
app.use(i18n);

// Components
app.use(plazaUi, { resolveIcon: getIcon });
app.use(plazaExtraComponents);
app.use(plazaPlayer);
app.use(plazaWindows);
app.use(platform);

app.component('App', App);
app.mount('#app');

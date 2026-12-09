import '@mobile/styles/dist.scss';
import '@ui/styles/ui.scss';
import '@mobile/styles/app.scss';

import { createPlazaApp } from '@app/bootstrap.ts';
import platform from '@mobile/platform.ts';
import App from '@mobile/App.vue';

createPlazaApp(App, platform).mount('#app');

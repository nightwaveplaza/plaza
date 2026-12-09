import '@web/styles/dist.scss';
import '@ui/styles/ui.scss';
import '@web/styles/app.scss';

import { router } from '@web/router';
import { createPlazaApp } from '@app/bootstrap.ts';
import platform from '@web/platform.ts';
import App from '@web/views/App.vue';

const app = createPlazaApp(App, platform);
app.use(router);
app.mount('#app');

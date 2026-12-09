import '@app/styles/dist.scss';
import '@ui/styles/ui.scss';
import '@app/styles/app.scss';

import { router } from '@app/router';
import { createPlazaApp } from '@app/bootstrap.ts';
import platform from '@app/platform/web.ts';
import App from '@app/views/App.vue';

const app = createPlazaApp(App, platform);
app.use(router);
app.mount('#app');

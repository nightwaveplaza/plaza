import Index from '@web/views/Index.vue';
import ResetPassword from '@web/views/ResetPassword.vue';
import UserRegister from '@web/views/UserRegister.vue';
import SupportUs from '@web/views/SupportUs.vue';
import PageNotFound from '@web/views/PageNotFound.vue';

export default [
  {
    path: '/',
    name: 'index',
    component: Index,
  },
  {
    path: '/reset/:token?',
    name: 'reset',
    component: ResetPassword,
    props: true,
  },
  {
    path: '/register',
    name: 'register',
    component: UserRegister,
  },
  {
    path: '/donate',
    name: 'donate',
    component: SupportUs,
  },
  {
    path: '/404',
    name: '404',
    component: PageNotFound,
  },
  {
    path: '/:pathMatch(.*)*',
    component: PageNotFound,
  },
];

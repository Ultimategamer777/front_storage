import { route } from 'quasar/wrappers';
import { createMemoryHistory, createRouter, createWebHistory } from 'vue-router';

import routes from './routes';
import isAuthenticated from './auth-guard';

export default route(function () {
  const createHistory = process.env.SERVER ? createMemoryHistory : createWebHistory;

  const Router = createRouter({
    scrollBehavior: () => ({ left: 0, top: 0 }),
    routes,

    // Leave this as is and make changes in quasar.conf.js instead!
    history: createHistory(process.env.VUE_ROUTER_BASE),
  });

  Router.beforeEach((to, from, next) => {
    isAuthenticated(to, from, next);
  });

  return Router;
});

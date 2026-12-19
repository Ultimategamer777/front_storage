import { RouteRecordRaw } from 'vue-router';

const routes: RouteRecordRaw[] = [
  {
    path: '/login',
    name: 'login',
    component: () => import('pages/sesion/Login.vue'),
    meta: { requiresAuth: false }
  },
  {
    path: '/',
    component: () => import('layouts/MainLayout.vue'),
    children: [
      {
        path: '',
        name: 'dashboard',
        component: () => import('pages/dashboard/panel/IndexPage.vue'),
        meta: { requiresAuth: true }
      },
      {
        path: 'buckets',
        name: 'index.buckets',
        component: () => import('pages/dashboard/buckets/IndexPage.vue'),
        meta: { requiresAuth: true }
      },
      {
        // Dentro del bucket se gestionan los archivos  ·  la carpeta actual va en ?prefijo=
        path: 'buckets/:bucket',
        name: 'index.archivos',
        component: () => import('pages/dashboard/archivos/IndexPage.vue'),
        meta: { requiresAuth: true }
      },
      {
        path: 'metricas',
        name: 'index.metricas',
        component: () => import('pages/dashboard/metricas/IndexPage.vue'),
        meta: { requiresAuth: true }
      },
      {
        path: 'claves',
        name: 'index.claves',
        component: () => import('pages/dashboard/claves/IndexPage.vue'),
        meta: { requiresAuth: true }
      },
      {
        path: 'usuarios',
        name: 'index.usuarios',
        component: () => import('pages/dashboard/usuarios/IndexPage.vue'),
        meta: { requiresAuth: true, soloAdmin: true }
      },
      {
        path: 'perfil',
        name: 'perfil',
        component: () => import('pages/dashboard/perfil/IndexPage.vue'),
        meta: { requiresAuth: true }
      },
    ],
  },

  // Always leave this as last one,
  // but you can also remove it
  {
    path: '/:catchAll(.*)*',
    component: () => import('pages/ErrorNotFound.vue'),
  },
];

export default routes;

import { useAuthStorageStore } from 'stores/auth-storage';
import { RouteLocationNormalized, NavigationGuardNext } from 'vue-router';

const isAuthenticated = (
  to: RouteLocationNormalized,
  from: RouteLocationNormalized,
  next: NavigationGuardNext
) => {
  const store = useAuthStorageStore();

  // Ya con sesión, el login no tiene sentido
  if (to.name === 'login' && store.token) return next({ name: 'dashboard' });

  if (!to.meta.requiresAuth) return next();
  if (!store.token || !store.user) return next('/login');

  // Rutas solo para administradores (usuarios); el ISP vuelve al inicio
  if (to.meta.soloAdmin && !store.esAdmin) return next({ name: 'dashboard' });

  // El ISP no usa la lista general: entra directo a los archivos de su bucket
  if (!store.esAdmin && store.user?.bucket && (to.name === 'dashboard' || to.name === 'index.buckets'))
    return next({ name: 'index.archivos', params: { bucket: store.user.bucket } });

  next();
};

export default isAuthenticated;

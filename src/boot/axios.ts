import { boot } from 'quasar/wrappers';
import axios, { AxiosInstance } from 'axios';

declare module '@vue/runtime-core' {
  interface ComponentCustomProperties {
    $axios: AxiosInstance;
    $api: AxiosInstance;
  }
}

// Clave donde pinia (auth-storage) persiste la sesión.
export const claveSesion = `auth/storage/${import.meta.env.VITE_COMPANY_NAME || 'default'}`;

// Sin baseURL: el panel pide todo a su mismo origen (proxy de quasar en dev, proxy inverso en producción).
const api = axios.create({
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use(function (config) {
  const sesion = JSON.parse(localStorage.getItem(claveSesion) as string);
  if (sesion?.token) config.headers.Authorization = `Bearer ${sesion.token}`;
  return config;
});

// Sesión vencida o cerrada en otro lado: se limpia y se vuelve al login.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && !String(error.config?.url).endsWith('/_admin/login')) {
      localStorage.removeItem(claveSesion);
      location.replace('/login');
    }
    return Promise.reject(error);
  }
);

export default boot(({ app }) => {
  app.config.globalProperties.$axios = axios;
  app.config.globalProperties.$api = api;
});

export { api };

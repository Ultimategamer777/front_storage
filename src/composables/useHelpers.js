import { useQuasar, Screen } from 'quasar';
import { useQueryClient } from '@tanstack/vue-query';
import { api } from 'boot/axios';
import { useAuthStorageStore } from 'stores/auth-storage';
import { mensajeError } from 'src/utils/formato';

const useHelpers = () => {
  const $q = useQuasar();
  const router = useRouter();
  const queryClient = useQueryClient();
  const authStore = useAuthStorageStore();

  const mostrarNotify = (type, message, position = 'top-right') => {
    if (Screen.xs) position = 'top';
    $q.notify({ type, message, position, timeout: 3000 });
  };

  // Resuelve true si el usuario acepta.
  const confirmar = (message, label = 'Eliminar') =>
    new Promise((resolve) => {
      $q.dialog({
        title: 'Confirmar',
        message,
        ok: { push: true, label, color: 'teal-7' },
        cancel: { push: true, color: 'blue-grey-8', label: 'Cancelar' },
      })
        .onOk(() => resolve(true))
        .onDismiss(() => resolve(false));
    });

  const cerrarSesion = async () => {
    try { await api.post('/_admin/logout'); } catch { /* sin conexión o sesión ya vencida */ }
    queryClient.clear();
    authStore.resetValues();
    router.push('/login');
  };

  return { api, authStore, mostrarNotify, confirmar, cerrarSesion, mensajeError };
};

export default useHelpers;

import { useQuery, useQueryClient } from '@tanstack/vue-query';
import { api } from 'boot/axios';

// Bucket: { name, public, created, objects, bytes, quota }  ·  quota en bytes, 0 = ilimitado
// Un ISP recibe solo su bucket; el admin, todos.
export const useBuckets = () => {
  const queryClient = useQueryClient();
  const query = useQuery({
    queryKey: ['buckets'],
    queryFn: async () => (await api.get('/_admin/buckets')).data,
  });
  const refrescar = () => queryClient.invalidateQueries({ queryKey: ['buckets'] });
  return { ...query, buckets: computed(() => query.data.value ?? []), refrescar };
};

// Dirección pública del servicio S3 (endpoint que van a usar los backends).
// En dev el proxy solo pasa /_admin, así que los enlaces van directo al servicio.
export const urlPublica = () => {
  const porDefecto = import.meta.env.VITE_AMBIENTE === 'dev' ? 'http://localhost:9000' : location.origin;
  return (import.meta.env.VITE_PUBLIC_URL || porDefecto).replace(/\/$/, '');
};

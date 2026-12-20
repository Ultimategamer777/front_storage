import { useBuckets } from "src/composables/useBuckets";
import { bytes } from "src/utils/formato";
import { useAuthStorageStore } from "stores/auth-storage";
import { useDisco } from "./useDisco";

// Totales y uso de los buckets
export const usePanel = () => {
  const { buckets, isLoading } = useBuckets();
  const authStore = useAuthStorageStore();

  const totales = computed(() => ({
    buckets: buckets.value.length,
    objetos: buckets.value.reduce((a, b) => a + b.objects, 0),
    bytes:   buckets.value.reduce((a, b) => a + b.bytes, 0),
  }));

  const tarjetas = computed(() => [
    { titulo: 'Buckets',       valor: totales.value.buckets,         icono: 'inventory_2', color: 'primary' },
    { titulo: 'Archivos',      valor: totales.value.objetos.toLocaleString('es'), icono: 'description', color: 'teal' },
    { titulo: 'Almacenamiento', valor: bytes(totales.value.bytes),   icono: 'storage',     color: 'orange' },
  ]);

  const porUso = computed(() => [...buckets.value].sort((a, b) => b.bytes - a.bytes));

  const { info: disco } = useDisco(computed(() => totales.value.bytes), computed(() => authStore.esAdmin));

  return { tarjetas, porUso, disco, isLoading };
};

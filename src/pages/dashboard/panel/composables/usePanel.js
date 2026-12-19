import { useBuckets } from "src/composables/useBuckets";
import { bytes } from "src/utils/formato";

// Totales y uso de los buckets
export const usePanel = () => {
  const { buckets, isLoading } = useBuckets();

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

  return { tarjetas, porUso, isLoading };
};

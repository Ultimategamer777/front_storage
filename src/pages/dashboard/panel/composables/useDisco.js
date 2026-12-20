import { useQuery } from "@tanstack/vue-query";
import { api } from "boot/axios";

// Disco del VPS: { total, free } en bytes. Solo para el admin.
// Ritmo de subida = bytes subidos en los últimos 7 días / 7 (aproximado: no descuenta lo borrado).
export const useDisco = (archivos, habilitado) => {
  const { data: disco } = useQuery({
    queryKey: ["disco"],
    queryFn: async () => (await api.get("/_admin/disk")).data,
    refetchInterval: 60000,
    enabled: habilitado,
  });
  const { data: metricas } = useQuery({
    queryKey: ["metricas", 7],
    queryFn: async () => (await api.get("/_admin/metrics", { params: { days: 7 } })).data,
    enabled: habilitado,
  });

  const info = computed(() => {
    const d = disco.value;
    if (!d?.total) return null;
    const usado = d.total - d.free;
    const mios = Math.min(archivos.value, usado);
    const pct = usado / d.total;
    const porDia = (metricas.value ?? []).reduce((a, m) => a + m.bytesIn, 0) / 7;
    return {
      total: d.total,
      libre: d.free,
      usado,
      mios,
      otros: usado - mios,
      pct,
      porDia,
      diasLleno: porDia > 0 ? d.free / porDia : null,
      color: pct >= 0.9 ? "negative" : pct >= 0.75 ? "warning" : "positive",
      estado: pct >= 0.9 ? "Casi lleno" : pct >= 0.75 ? "Llenándose" : "Todo bien",
    };
  });

  return { info };
};

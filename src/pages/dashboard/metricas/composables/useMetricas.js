import useHelpers from "src/composables/useHelpers";
import { useBuckets } from "src/composables/useBuckets";
import { bytes, fecha } from "src/utils/formato";
import { useQuery } from "@tanstack/vue-query";
import dayjs from "dayjs";

// Metrica: { bucket, day, uploads, downloads, bytesIn, bytesOut, errors }
export const useMetricas = () => {
  const { api, authStore } = useHelpers();
  const { buckets } = useBuckets();
  const route = useRoute();
  const router = useRouter();

  // bucket elegido en ?bucket= ("" = todos); el ISP solo tiene el suyo
  const elegido = computed({
    get: () => (authStore.esAdmin ? String(route.query.bucket ?? "") : (authStore.user?.bucket ?? "")),
    set: (bucket) => router.replace({ query: bucket ? { bucket } : {} }),
  });
  const opciones = computed(() => [{ label: "Todos los buckets", value: "" }, ...buckets.value.map((b) => ({ label: b.name, value: b.name }))]);

  const dias = ref(30);
  const periodos = [{ label: "Hoy", value: 1 }, { label: "7 días", value: 7 }, { label: "30 días", value: 30 }];

  const { data, isFetching } = useQuery({
    queryKey: ["metricas", dias],
    queryFn: async () => (await api.get("/_admin/metrics", { params: { days: dias.value } })).data,
    refetchInterval: 15000,
  });

  const sumar = (filas) =>
    filas.reduce(
      (t, m) => ({
        uploads: t.uploads + m.uploads,
        downloads: t.downloads + m.downloads,
        bytesIn: t.bytesIn + m.bytesIn,
        bytesOut: t.bytesOut + m.bytesOut,
        errors: t.errors + m.errors,
      }),
      { uploads: 0, downloads: 0, bytesIn: 0, bytesOut: 0, errors: 0 }
    );

  const metricas = computed(() => (data.value ?? []).filter((m) => !elegido.value || m.bucket === elegido.value));
  const total = computed(() => sumar(metricas.value));
  const enVista = computed(() => buckets.value.filter((b) => !elegido.value || b.name === elegido.value));

  const numero = (v) => v.toLocaleString("es");
  const tarjetas = computed(() => [
    { titulo: "Espacio usado", icono: "storage", color: "orange", valor: bytes(enVista.value.reduce((a, b) => a + b.bytes, 0)) },
    { titulo: "Archivos", icono: "description", color: "teal", valor: numero(enVista.value.reduce((a, b) => a + b.objects, 0)) },
    { titulo: "Subidas", icono: "upload", color: "primary", valor: numero(total.value.uploads), nota: `${bytes(total.value.bytesIn)} recibidos` },
    { titulo: "Descargas", icono: "download", color: "primary", valor: numero(total.value.downloads), nota: `${bytes(total.value.bytesOut)} enviados` },
    { titulo: "Errores", icono: "error_outline", color: total.value.errors ? "negative" : "grey-6", valor: numero(total.value.errors) },
  ]);

  // todos los días del periodo, también los que no tuvieron movimiento
  const calendario = computed(() => {
    const hoy = dayjs().format("YYYY-MM-DD");
    const ultimo = metricas.value.reduce((a, m) => (m.day > a ? m.day : a), hoy);
    return Array.from({ length: dias.value }, (_, i) => {
      const day = dayjs(ultimo).subtract(dias.value - 1 - i, "day").format("YYYY-MM-DD");
      return { day, ...sumar(metricas.value.filter((m) => m.day === day)) };
    });
  });
  const trafico = computed(() => calendario.value.map((d) => ({ day: d.day, valores: [d.bytesIn, d.bytesOut] })));
  const actividad = computed(() => calendario.value.map((d) => ({ day: d.day, valores: [d.uploads, d.downloads] })));

  // una fila por bucket: lo que ocupa hoy + lo que consumió en el periodo
  const porBucket = computed(() =>
    enVista.value.map((b) => {
      const u = sumar(metricas.value.filter((m) => m.bucket === b.name));
      return { name: b.name, bytes: b.bytes, objects: b.objects, trafico: u.bytesIn + u.bytesOut, ...u };
    })
  );
  const ranking = computed(() => porBucket.value.filter((b) => b.trafico).sort((a, b) => b.trafico - a.trafico).slice(0, 10));

  const columna = (name, label, format) =>
    ({ name, label, field: name, format, align: "right", sortable: true });
  const uso = [
    columna("uploads", "Subidas", numero),
    columna("downloads", "Descargas", numero),
    columna("bytesIn", "Tráfico entrada", bytes),
    columna("bytesOut", "Tráfico salida", bytes),
    columna("errors", "Errores", numero),
  ];
  // la tabla muestra por bucket (todos) o por día (uno)
  const filas = computed(() => (elegido.value ? [...calendario.value].reverse() : porBucket.value));
  const columnas = computed(() =>
    elegido.value
      ? [{ name: "day", label: "Día", field: "day", align: "left", sortable: true, format: (v) => fecha(`${v}T00:00`, false) }, ...uso]
      : [{ name: "name", label: "Bucket", field: "name", align: "left", sortable: true }, columna("bytes", "Espacio", bytes), columna("objects", "Archivos", numero), ...uso]
  );
  const volver = computed(() => (authStore.esAdmin ? "/buckets" : `/buckets/${authStore.user?.bucket}`));

  return {
    authStore, elegido, opciones, dias, periodos, data, isFetching, numero,
    tarjetas, trafico, actividad, ranking, filas, columnas, volver,
  };
};

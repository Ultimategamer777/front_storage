import { useQuasar } from "quasar";
import useHelpers from "src/composables/useHelpers";
import { useBuckets } from "src/composables/useBuckets";
import { rutaObjeto } from "src/utils/formato";

// Listado, navegación por carpetas y borrado del bucket abierto
export const useArchivos = () => {
  const $q = useQuasar();
  const route = useRoute();
  const router = useRouter();
  const { api, authStore, mostrarNotify, confirmar, mensajeError } = useHelpers();
  const { buckets, refrescar } = useBuckets();

  const bucket  = computed(() => route.params.bucket || "");
  const prefijo = computed(() => route.query.prefijo || "");
  const actual = computed(() => buckets.value.find((b) => b.name === bucket.value));

  const filas = ref([]);
  const cargando = ref(false);
  const filter = ref("");
  // Paginado por cursor: cursores[i] = desde dónde empieza la página i+1
  const porPagina = ref(10);
  const cursores = ref([""]);
  const siguiente = ref("");
  const pagina = computed(() => cursores.value.length);
  let pedido = 0; // descarta respuestas de peticiones anteriores

  // El peso de las carpetas llega aparte para no retrasar el listado
  const pesarCarpetas = async () => {
    const origen = `${bucket.value}|${prefijo.value}`;
    try {
      const { data } = await api.get(`/_admin/buckets/${bucket.value}/folder-sizes`, { params: { prefix: prefijo.value } });
      if (origen !== `${bucket.value}|${prefijo.value}`) return; // ya navegó a otra carpeta
      filas.value = filas.value.map((f) => (f.tipo === "carpeta" ? { ...f, size: data[f.key] ?? 0 } : f));
    } catch {
      // sin peso, la fila queda vacía
    }
  };

  const cargar = async () => {
    if (!bucket.value) return;
    const turno = ++pedido;
    cargando.value = true;
    try {
      const { data } = await api.get(`/_admin/buckets/${bucket.value}/objects`, {
        params: {
          prefix: prefijo.value, delimiter: "/", max: porPagina.value,
          after: cursores.value.at(-1), filter: filter.value || "",
        },
      });
      if (turno !== pedido) return;
      const nuevas = [
        ...data.prefixes.map((p) => ({
          tipo: "carpeta", key: p, nombre: p.slice(prefijo.value.length).replace(/\/$/, ""),
        })),
        ...data.objects.map((o) => ({
          tipo: "archivo", key: o.key, nombre: o.key.slice(prefijo.value.length),
          size: o.size, contentType: o.contentType, modified: o.modified,
        })),
      ];
      // se borró lo último de la página: volver a la anterior
      if (!nuevas.length && pagina.value > 1) return anterior();
      filas.value = nuevas;
      siguiente.value = data.truncated ? data.next : "";
      if (data.prefixes.length) pesarCarpetas();
    } catch (error) {
      if (turno !== pedido) return;
      mostrarNotify("warning", mensajeError(error));
      filas.value = [];
      siguiente.value = "";
    }
    cargando.value = false;
  };

  const desdeElInicio = () => { cursores.value = [""]; cargar(); };
  const anterior = () => { cursores.value.pop(); cargar(); };
  const proxima = () => { cursores.value.push(siguiente.value); cargar(); };

  // al cambiar de carpeta se limpia la búsqueda; en los tres casos se vuelve a la página 1
  watch([bucket, prefijo], () => { filter.value = ""; });
  watch([bucket, prefijo, filter, porPagina], desdeElInicio, { immediate: true });

  // ── navegación ──
  const migas = computed(() => {
    let acum = "";
    const carpetas = prefijo.value.split("/").filter(Boolean).map((s) => ({ label: s, icon: "folder", key: (acum += s + "/") }));
    const lista = [
      ...(authStore.esAdmin ? [{ label: "Buckets", icon: "inventory_2", key: "", a: "/buckets" }] : []),
      { label: bucket.value, icon: "folder_special", key: "" },
      ...carpetas,
    ];
    return lista.map((m, i) => ({
      ...m,
      to: i === lista.length - 1 ? undefined : m.a ?? { name: "index.archivos", params: { bucket: bucket.value }, query: m.key ? { prefijo: m.key } : {} },
    }));
  });
  const irA = (key) => router.push({ params: { bucket: bucket.value }, query: key ? { prefijo: key } : {} });

  const nuevaCarpeta = () => {
    $q.dialog({
      title: "Nueva carpeta",
      prompt: { model: "", type: "text", isValid: (v) => !!v.trim() && !v.includes("/") && ![".", ".."].includes(v.trim()) },
      ok: { push: true, label: "Crear", color: "primary" },
      cancel: { push: true, color: "blue-grey-8", label: "Cancelar" },
    }).onOk(async (nombre) => {
      try {
        // carpeta vacía = objeto de 0 bytes con la clave terminada en "/"
        await api.put(rutaObjeto(bucket.value, `${prefijo.value}${nombre.trim()}/`), "", {
          headers: { "Content-Type": "application/x-directory" },
        });
        await cargar();
      } catch (error) {
        mostrarNotify("warning", mensajeError(error));
      }
    });
  };

  // ── eliminar ──
  const eliminar = async (f) => {
    if (!(await confirmar(`¿Eliminar "${f.nombre}"?`))) return;
    try {
      await api.delete(rutaObjeto(bucket.value, f.key));
      mostrarNotify("positive", "Archivo eliminado");
      cargar();
      refrescar();
    } catch (error) {
      mostrarNotify("warning", mensajeError(error));
    }
  };

  const eliminarCarpeta = async (c) => {
    if (!(await confirmar(`Se eliminarán todos los archivos dentro de "${c.nombre}". No se puede deshacer.`))) return;
    $q.loading.show({ message: "Eliminando…" });
    try {
      for (;;) {
        const { data } = await api.get(`/_admin/buckets/${bucket.value}/objects`, { params: { prefix: c.key, max: 1000 } });
        if (!data.objects.length) break;
        for (let i = 0; i < data.objects.length; i += 10)
          await Promise.all(data.objects.slice(i, i + 10).map((o) => api.delete(rutaObjeto(bucket.value, o.key))));
      }
      mostrarNotify("positive", "Carpeta eliminada");
    } catch (error) {
      mostrarNotify("warning", mensajeError(error));
    }
    $q.loading.hide();
    cargar();
    refrescar();
  };

  return {
    bucket, prefijo, actual, filas, cargando, filter, migas,
    porPagina, pagina, siguiente, anterior, proxima,
    cargar, irA, nuevaCarpeta, eliminar, eliminarCarpeta, refrescar,
  };
};

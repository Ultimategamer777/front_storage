import { useQuasar } from "quasar";
import useHelpers from "src/composables/useHelpers";
import { useBuckets } from "src/composables/useBuckets";
import { bytes } from "src/utils/formato";

// Crear y eliminar buckets
export const useBucket = () => {
  const $q = useQuasar();
  const router = useRouter();
  const { api, mostrarNotify, confirmar, mensajeError } = useHelpers();
  const { refrescar } = useBuckets();

  // ── crear ──
  const dialogCrear = ref(false);
  const guardando = ref(false);
  const nuevo = ref({ name: "", public: false, quota: 0 });
  const reglaNombre = [
    (v) => /^[a-z0-9][a-z0-9-]{1,61}[a-z0-9]$/.test(v) || "3-63 caracteres: minúsculas, números y guiones",
  ];

  const abrirCrear = () => {
    nuevo.value = { name: "", public: false, quota: 0 };
    dialogCrear.value = true;
  };

  const crear = async () => {
    guardando.value = true;
    try {
      await api.post("/_admin/buckets", nuevo.value);
      mostrarNotify("positive", "Bucket creado");
      dialogCrear.value = false;
      refrescar();
      router.push(`/buckets/${nuevo.value.name}`); // directo a subir archivos
    } catch (error) {
      mostrarNotify("warning", mensajeError(error));
    }
    guardando.value = false;
  };

  // ── eliminar ──
  const borrar = async (b, force) => {
    try {
      await api.delete(`/_admin/buckets/${b.name}${force ? "?force=1" : ""}`);
      mostrarNotify("positive", "Bucket eliminado");
      refrescar();
    } catch (error) {
      mostrarNotify("warning", mensajeError(error));
    }
  };

  // Con archivos, pide escribir el nombre
  const eliminar = async (b) => {
    if (!b.objects) {
      if (await confirmar(`¿Eliminar el bucket "${b.name}"? También se borran sus claves y usuarios.`)) borrar(b, false);
      return;
    }
    $q.dialog({
      title: "Eliminar bucket con archivos",
      message: `Se borrarán ${b.objects.toLocaleString("es")} archivos (${bytes(b.bytes)}), sus claves de acceso y sus usuarios. No se puede deshacer. Escribe "${b.name}" para confirmar.`,
      prompt: { model: "", type: "text", isValid: (v) => v === b.name },
      ok: { push: true, label: "Eliminar todo", color: "negative" },
      cancel: { push: true, color: "blue-grey-8", label: "Cancelar" },
    }).onOk(() => borrar(b, true));
  };

  return { dialogCrear, guardando, nuevo, reglaNombre, abrirCrear, crear, eliminar };
};

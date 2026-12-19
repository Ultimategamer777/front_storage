import { useQuery, useQueryClient } from "@tanstack/vue-query";
import { copyToClipboard } from "quasar";
import useHelpers from "src/composables/useHelpers";

// Clave: { accessKey, secretKey, bucket }  ·  bucket "" = global
export const useListaClaves = (filtroBucket) => {
  const { api } = useHelpers();
  const { data, isLoading } = useQuery({
    queryKey: ["claves", filtroBucket],
    queryFn: async () => (await api.get("/_admin/keys", { params: { bucket: filtroBucket.value } })).data,
  });
  return { claves: computed(() => data.value ?? []), isLoading };
};

export const useClaves = () => {
  const queryClient = useQueryClient();
  const { api, mostrarNotify, confirmar, mensajeError } = useHelpers();
  const refrescar = () => queryClient.invalidateQueries({ queryKey: ["claves"] });

  const copiar = async (texto, que) => {
    await copyToClipboard(texto);
    mostrarNotify("positive", `${que} copiado`);
  };

  // Resuelve true si se creó
  const crear = async (bucket) => {
    try {
      await api.post("/_admin/keys", { bucket });
      mostrarNotify("positive", "Clave creada");
      refrescar();
      return true;
    } catch (error) {
      mostrarNotify("warning", mensajeError(error));
      return false;
    }
  };

  const eliminar = async (c) => {
    if (!(await confirmar(`Los sistemas que usen la clave ${c.accessKey} dejarán de tener acceso.`))) return;
    try {
      await api.delete(`/_admin/keys/${c.accessKey}`);
      mostrarNotify("positive", "Clave eliminada");
      refrescar();
    } catch (error) {
      mostrarNotify("warning", mensajeError(error));
    }
  };

  return { copiar, crear, eliminar };
};

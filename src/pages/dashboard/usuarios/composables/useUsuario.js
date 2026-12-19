import { useQuery, useQueryClient } from "@tanstack/vue-query";
import { useQuasar } from "quasar";
import useHelpers from "src/composables/useHelpers";

// Usuario: { id, email, role: "admin" | "isp", bucket, created }
export const useListaUsuarios = () => {
  const { api } = useHelpers();
  const { data, isLoading } = useQuery({
    queryKey: ["usuarios"],
    queryFn: async () => (await api.get("/_admin/users")).data,
  });
  return { usuarios: computed(() => data.value ?? []), isLoading };
};

export const useUsuario = () => {
  const $q = useQuasar();
  const queryClient = useQueryClient();
  const { api, mostrarNotify, confirmar, mensajeError } = useHelpers();
  const refrescar = () => queryClient.invalidateQueries({ queryKey: ["usuarios"] });

  // ── crear ──
  const dialogCrear = ref(false);
  const guardando = ref(false);
  const isPwd = ref(true);
  const nuevo = ref({ email: "", password: "", role: "isp", bucket: "" });

  const reglaCorreo = [(v) => /^\S+@\S+\.\S+$/.test(v) || "Ingresa un correo válido"];
  const reglaPassword = [(v) => (v.length >= 8 && v.length <= 72) || "Entre 8 y 72 caracteres"];

  const abrirCrear = () => {
    nuevo.value = { email: "", password: "", role: "isp", bucket: "" };
    dialogCrear.value = true;
  };

  const crear = async () => {
    guardando.value = true;
    try {
      await api.post("/_admin/users", nuevo.value);
      mostrarNotify("positive", "Usuario creado");
      dialogCrear.value = false;
      refrescar();
    } catch (error) {
      mostrarNotify("warning", mensajeError(error));
    }
    guardando.value = false;
  };

  // ── restablecer contraseña / eliminar ──
  const restablecer = (u) => {
    $q.dialog({
      title: "Restablecer contraseña",
      message: `Nueva contraseña para ${u.email} (cierra sus sesiones abiertas).`,
      prompt: { model: "", type: "text", isValid: (v) => v.length >= 8 && v.length <= 72 },
      ok: { push: true, label: "Guardar", color: "primary" },
      cancel: { push: true, color: "blue-grey-8", label: "Cancelar" },
    }).onOk(async (password) => {
      try {
        await api.patch(`/_admin/users/${u.id}`, { password });
        mostrarNotify("positive", "Contraseña actualizada");
      } catch (error) {
        mostrarNotify("warning", mensajeError(error));
      }
    });
  };

  const eliminar = async (u) => {
    if (!(await confirmar(`¿Eliminar al usuario ${u.email}?`))) return;
    try {
      await api.delete(`/_admin/users/${u.id}`);
      mostrarNotify("positive", "Usuario eliminado");
      refrescar();
    } catch (error) {
      mostrarNotify("warning", mensajeError(error));
    }
  };

  return {
    dialogCrear, guardando, isPwd, nuevo, reglaCorreo, reglaPassword,
    abrirCrear, crear, restablecer, eliminar,
  };
};

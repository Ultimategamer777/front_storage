import useHelpers from "src/composables/useHelpers";

// Cambio de contraseña de la cuenta actual
export const usePerfil = () => {
  const { api, authStore, mostrarNotify, mensajeError } = useHelpers();

  const form = ref({ current: "", new: "", repetir: "" });
  const isPwd = ref(true);
  const guardando = ref(false);

  const reglas = {
    actual: [(v) => !!v || "Escribe tu contraseña actual"],
    nueva: [(v) => (v.length >= 8 && v.length <= 72) || "Entre 8 y 72 caracteres"],
    repetir: [(v) => v === form.value.new || "No coincide con la nueva contraseña"],
  };

  const cambiar = async () => {
    guardando.value = true;
    try {
      const { data } = await api.post("/_admin/me/password", { current: form.value.current, new: form.value.new });
      // El servicio cierra todas las sesiones y devuelve una nueva para esta
      authStore.setSesion(data.token, authStore.user, data.expiresAt);
      form.value = { current: "", new: "", repetir: "" };
      mostrarNotify("positive", "Contraseña actualizada");
    } catch (error) {
      mostrarNotify("warning", mensajeError(error));
    }
    guardando.value = false;
  };

  return { form, isPwd, guardando, reglas, cambiar };
};

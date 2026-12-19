<script setup>
  import { api } from "boot/axios";
  import { rutaObjeto } from "src/utils/formato";

  const props = defineProps({
    bucket: { type: String, required: true },
    objeto: { type: String, required: true },
    tipo: { type: String, required: true },
    icono: { type: String, required: true },
  });

  // El servicio genera la miniatura (?w=64); se pide solo cuando la fila entra en pantalla.
  const esImagen = /^image\/(jpeg|png|gif|webp)$/.test(props.tipo);
  const url = ref("");
  const el = ref(null);
  let obs = null;

  onMounted(() => {
    if (!esImagen || !el.value) return;
    obs = new IntersectionObserver(async ([e]) => {
      if (!e.isIntersecting) return;
      obs?.disconnect();
      try {
        const { data } = await api.get(rutaObjeto(props.bucket, props.objeto), { params: { w: 64 }, responseType: "blob" });
        url.value = URL.createObjectURL(data);
      } catch {
        /* se queda el ícono */
      }
    });
    obs.observe(el.value);
  });

  onBeforeUnmount(() => {
    obs?.disconnect();
    if (url.value) URL.revokeObjectURL(url.value);
  });
</script>

<template>
  <div ref="el" class="q-mr-sm flex flex-center" style="width: 36px; height: 36px">
    <img v-if="url" :src="url" style="width: 36px; height: 36px; object-fit: cover; border-radius: 4px" />
    <q-icon v-else :name="icono" size="22px" color="blue-grey-5" />
  </div>
</template>

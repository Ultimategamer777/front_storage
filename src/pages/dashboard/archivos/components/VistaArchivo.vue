<script setup>
  import useHelpers from "src/composables/useHelpers";
  import { useDescargas } from "../composables/useDescargas";

  const props = defineProps({ bucket: { type: String, required: true } });

  const { mostrarNotify, mensajeError } = useHelpers();
  const { descargarBlob } = useDescargas(toRef(props, "bucket"));

  const vista = ref({ abierta: false, url: "", tipo: "", nombre: "" });

  const onVer = async (f) => {
    try {
      const tipo = f.contentType ?? "";
      const data = await descargarBlob(f);
      // lo que va al iframe es siempre PDF, diga lo que diga quien subió el archivo
      const blob = /^(image|video|audio)\//.test(tipo) ? data : new Blob([data], { type: "application/pdf" });
      vista.value = { abierta: true, url: URL.createObjectURL(blob), tipo, nombre: f.nombre };
    } catch (error) {
      mostrarNotify("warning", mensajeError(error));
    }
  };
  watch(() => vista.value.abierta, (a) => { if (!a) URL.revokeObjectURL(vista.value.url); });

  defineExpose({ onVer });
</script>

<template>
  <q-dialog v-model="vista.abierta">
    <q-card style="width: 900px; max-width: 95vw">
      <q-card-section class="row items-center q-pb-none">
        <div class="text-subtitle1 text-weight-medium ellipsis">{{ vista.nombre }}</div>
        <q-space />
        <q-btn icon="close" flat round dense v-close-popup />
      </q-card-section>
      <q-card-section class="flex flex-center">
        <img v-if="vista.tipo.startsWith('image/')" :src="vista.url" style="max-width: 100%; max-height: 75vh" />
        <video v-else-if="vista.tipo.startsWith('video/')" :src="vista.url" controls style="max-width: 100%; max-height: 75vh" />
        <audio v-else-if="vista.tipo.startsWith('audio/')" :src="vista.url" controls />
        <iframe v-else :src="vista.url" style="width: 100%; height: 75vh; border: 0" />
      </q-card-section>
    </q-card>
  </q-dialog>
</template>

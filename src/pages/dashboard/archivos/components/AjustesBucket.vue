<script setup>
  import useHelpers from "src/composables/useHelpers";
  import { useBuckets } from "src/composables/useBuckets";
  import CampoCuota from "src/components/CampoCuota.vue";
  import FilaOpcion from "src/components/FilaOpcion.vue";

  const props = defineProps({ bucket: { type: Object, required: true } });
  const abierto = defineModel({ type: Boolean, default: false });

  const { api, mostrarNotify, confirmar, mensajeError } = useHelpers();
  const { refrescar } = useBuckets();

  const publico = ref(false);
  const cuota = ref(0);
  const guardando = ref(false);

  const reiniciar = () => {
    publico.value = props.bucket.public;
    cuota.value = props.bucket.quota;
  };

  const cambiarAcceso = async (v) => {
    const ok = await confirmar(
      v
        ? `Cualquiera con el enlace podrá ver los archivos de "${props.bucket.name}" sin iniciar sesión.`
        : `Los archivos de "${props.bucket.name}" volverán a ser privados.`,
      v ? "Hacer público" : "Hacer privado"
    );
    if (!ok) return;
    try {
      await api.patch(`/_admin/buckets/${props.bucket.name}`, { public: v });
      publico.value = v;
      mostrarNotify("positive", v ? "Bucket público" : "Bucket privado");
      refrescar();
    } catch (error) {
      mostrarNotify("warning", mensajeError(error));
    }
  };

  const guardarCuota = async () => {
    guardando.value = true;
    try {
      await api.patch(`/_admin/buckets/${props.bucket.name}`, { quota: cuota.value });
      mostrarNotify("positive", cuota.value ? "Cuota actualizada" : "Bucket sin límite de espacio");
      refrescar();
    } catch (error) {
      mostrarNotify("warning", mensajeError(error));
    }
    guardando.value = false;
  };
</script>

<template>
  <q-dialog v-model="abierto" @before-show="reiniciar">
    <q-card style="width: 480px; max-width: 95vw; border-radius: 16px">
      <q-card-section class="row items-center no-wrap q-gutter-x-md q-pb-sm">
        <div class="dlg-icono"><q-icon name="settings" size="26px" /></div>
        <div class="col" style="min-width: 0">
          <div class="text-h6 text-grey-8">Ajustes del bucket</div>
        </div>
        <q-btn icon="close" flat round dense color="grey-7" v-close-popup />
      </q-card-section>

      <q-separator />

      <q-card-section>
        <div class="dlg-seccion">Acceso</div>
        <FilaOpcion
          :icono="publico ? 'public' : 'lock'"
          :titulo="publico ? 'Público' : 'Privado'"
          :descripcion="publico ? 'Los archivos se ven sin iniciar sesión' : 'Solo con clave de acceso o sesión'"
          :activa="publico"
        >
          <q-toggle :model-value="publico" color="teal" @update:model-value="cambiarAcceso" />
        </FilaOpcion>
      </q-card-section>

      <q-card-section class="q-pt-none">
        <div class="dlg-seccion">Espacio</div>
        <q-form @submit="guardarCuota">
          <CampoCuota v-model="cuota" />
          <div class="row justify-end q-mt-md">
            <q-btn
              unelevated
              no-caps
              color="primary"
              icon="save"
              label="Guardar cuota"
              type="submit"
              :loading="guardando"
              :disable="cuota === bucket.quota"
            />
          </div>
        </q-form>
      </q-card-section>
    </q-card>
  </q-dialog>
</template>

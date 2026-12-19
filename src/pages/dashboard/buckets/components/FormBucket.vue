<script setup>
  import CampoCuota from "src/components/CampoCuota.vue";
  import FilaOpcion from "src/components/FilaOpcion.vue";
  import { useBucket } from "../composables/useBucket";

  const { dialogCrear, guardando, nuevo, reglaNombre, abrirCrear, crear } = useBucket();

  defineExpose({ onCreated: abrirCrear });
</script>

<template>
  <q-dialog v-model="dialogCrear">
    <q-card style="width: 460px; max-width: 95vw; border-radius: 16px">
      <q-form @submit="crear">
        <q-card-section class="row items-center no-wrap q-gutter-x-md q-pb-sm">
          <div class="dlg-icono"><q-icon name="create_new_folder" size="26px" /></div>
          <div>
            <div class="text-h6 text-grey-8">Nuevo bucket</div>
            <div class="text-caption text-grey-7">Un espacio de almacenamiento para un ISP</div>
          </div>
        </q-card-section>

        <q-card-section class="q-pt-sm q-gutter-y-md">
          <q-input
            v-model.trim="nuevo.name"
            outlined
            autofocus
            label="Nombre"
            hint="Un bucket por ISP, ej. isp-acme"
            :rules="reglaNombre"
            lazy-rules
          >
            <template v-slot:prepend><q-icon name="dns" color="primary" /></template>
          </q-input>

          <FilaOpcion
            :icono="nuevo.public ? 'public' : 'lock'"
            titulo="Acceso público"
            :descripcion="nuevo.public ? 'Los archivos se ven sin iniciar sesión' : 'Solo con clave de acceso o sesión'"
            :activa="nuevo.public"
          >
            <q-toggle v-model="nuevo.public" color="teal" />
          </FilaOpcion>

          <CampoCuota v-model="nuevo.quota" />
        </q-card-section>

        <q-separator />
        <q-card-actions align="right" class="q-pa-md q-gutter-x-sm">
          <q-btn flat no-caps color="blue-grey-8" label="Cancelar" v-close-popup />
          <q-btn unelevated no-caps color="primary" icon="add" label="Crear bucket" type="submit" :loading="guardando" />
        </q-card-actions>
      </q-form>
    </q-card>
  </q-dialog>
</template>

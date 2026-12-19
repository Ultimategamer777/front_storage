<script setup>
  import { useBuckets } from "src/composables/useBuckets";
  import { useUsuario } from "../composables/useUsuario";

  const { buckets } = useBuckets();
  const { dialogCrear, guardando, isPwd, nuevo, reglaCorreo, reglaPassword, abrirCrear, crear } = useUsuario();

  defineExpose({ onCreated: abrirCrear });
</script>

<template>
  <q-dialog v-model="dialogCrear">
    <q-card style="width: 440px; max-width: 95vw">
      <q-form @submit="crear">
        <q-card-section class="text-h6 text-grey-7">Nuevo usuario</q-card-section>
        <q-card-section class="q-gutter-y-sm">
          <q-input v-model.trim="nuevo.email" type="email" outlined autofocus label="Correo" :rules="reglaCorreo" lazy-rules />
          <q-input
            v-model="nuevo.password"
            :type="isPwd ? 'password' : 'text'"
            outlined
            label="Contraseña"
            autocomplete="new-password"
            :rules="reglaPassword"
            lazy-rules
          >
            <template v-slot:append>
              <q-icon :name="isPwd ? 'visibility_off' : 'visibility'" class="cursor-pointer" @click="isPwd = !isPwd" />
            </template>
          </q-input>
          <q-select
            v-model="nuevo.role"
            :options="[{ label: 'ISP (solo su bucket)', value: 'isp' }, { label: 'Administrador (todo)', value: 'admin' }]"
            emit-value
            map-options
            outlined
            label="Rol"
          />
          <q-select
            v-if="nuevo.role === 'isp'"
            v-model="nuevo.bucket"
            :options="buckets.map((b) => b.name)"
            outlined
            label="Bucket"
            :rules="[(v) => !!v || 'Elige el bucket de este ISP']"
            lazy-rules
          />
        </q-card-section>
        <q-card-actions align="right" class="q-pa-md">
          <q-btn flat color="blue-grey-8" label="Cancelar" v-close-popup />
          <q-btn unelevated color="primary" label="Crear" type="submit" :loading="guardando" />
        </q-card-actions>
      </q-form>
    </q-card>
  </q-dialog>
</template>

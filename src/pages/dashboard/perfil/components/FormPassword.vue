<script setup>
  import { usePerfil } from "../composables/usePerfil";

  const { form, isPwd, guardando, reglas, cambiar } = usePerfil();
</script>

<template>
  <div class="col-12 col-md-7">
    <q-card flat class="shadow_custom">
      <q-form @submit="cambiar">
        <q-card-section>
          <div class="text-grey-7 text-h6">Cambiar contraseña</div>
          <div class="text-grey-6 q-mt-xs">Se cerrarán tus sesiones abiertas en otros dispositivos.</div>
        </q-card-section>
        <q-card-section class="q-gutter-y-sm">
          <q-input
            v-model="form.current"
            :type="isPwd ? 'password' : 'text'"
            outlined
            label="Contraseña actual"
            autocomplete="current-password"
            :rules="reglas.actual"
            lazy-rules
          />
          <q-input
            v-model="form.new"
            :type="isPwd ? 'password' : 'text'"
            outlined
            label="Nueva contraseña"
            autocomplete="new-password"
            :rules="reglas.nueva"
            lazy-rules
          />
          <q-input
            v-model="form.repetir"
            :type="isPwd ? 'password' : 'text'"
            outlined
            label="Repetir nueva contraseña"
            autocomplete="new-password"
            :rules="reglas.repetir"
            lazy-rules
          >
            <template v-slot:append>
              <q-icon :name="isPwd ? 'visibility_off' : 'visibility'" class="cursor-pointer" @click="isPwd = !isPwd" />
            </template>
          </q-input>
        </q-card-section>
        <q-card-actions align="right" class="q-pa-md">
          <q-btn unelevated color="primary" label="Guardar" type="submit" :loading="guardando" />
        </q-card-actions>
      </q-form>
    </q-card>
  </div>
</template>

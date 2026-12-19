<script setup>
  // Fila de opción con icono, título, descripción y un control (toggle) a la derecha
  defineProps({
    icono: { type: String, required: true },
    titulo: { type: String, required: true },
    descripcion: { type: String, default: "" },
    activa: Boolean,
  });
</script>

<template>
  <div class="fila-opcion" :class="{ activa }">
    <q-icon :name="icono" size="24px" :color="activa ? 'teal' : 'blue-grey-4'" />
    <div class="col" style="min-width: 0">
      <div class="text-weight-medium">{{ titulo }}</div>
      <div v-if="descripcion" class="text-caption text-grey-7">{{ descripcion }}</div>
    </div>
    <slot />
  </div>
</template>

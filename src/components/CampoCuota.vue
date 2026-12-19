<script setup>
  import FilaOpcion from "src/components/FilaOpcion.vue";

  // v-model en bytes; 0 = ilimitado
  const model = defineModel({ type: Number, default: 0 });

  const unidades = [
    { label: "MB", valor: 1024 ** 2 },
    { label: "GB", valor: 1024 ** 3 },
    { label: "TB", valor: 1024 ** 4 },
  ];

  const inicial = [...unidades].reverse().find((u) => model.value >= u.valor) ?? unidades[1];
  const ilimitado = ref(!model.value);
  const unidad = ref(inicial.valor);
  const cantidad = ref(model.value ? +(model.value / inicial.valor).toFixed(2) : null);

  watch([ilimitado, unidad, cantidad], () => {
    model.value = ilimitado.value || !cantidad.value ? 0 : Math.round(cantidad.value * unidad.value);
  });
</script>

<template>
  <div>
    <FilaOpcion
      icono="all_inclusive"
      titulo="Espacio ilimitado"
      descripcion="Sin tope de almacenamiento"
      :activa="ilimitado"
    >
      <q-toggle v-model="ilimitado" color="teal" />
    </FilaOpcion>
    <div v-if="!ilimitado" class="row q-col-gutter-sm q-mt-xs">
      <div class="col-7">
        <q-input
          v-model.number="cantidad"
          type="number"
          min="0.01"
          step="any"
          outlined
          dense
          label="Espacio máximo"
          :rules="[(v) => v > 0 || 'Indica un valor mayor a 0']"
          lazy-rules
        />
      </div>
      <div class="col-5">
        <q-select v-model="unidad" :options="unidades" option-label="label" option-value="valor" emit-value map-options outlined dense />
      </div>
    </div>
  </div>
</template>

<script setup>
  defineProps({ tarjetas: { type: Array, required: true } });
</script>

<template>
  <div class="col-12">
    <div class="row q-col-gutter-md">
      <div v-for="t in tarjetas" :key="t.titulo" class="col-6 col-sm-4 col-lg">
        <q-card flat class="shadow_custom tarjeta-resumen full-height">
          <q-card-section>
            <div class="row items-center no-wrap q-gutter-x-sm text-grey-7">
              <q-icon :name="t.icono" :color="t.color" size="22px" />
              <div class="text-uppercase text-weight-bold ellipsis" style="font-size: 12px">{{ t.titulo }}</div>
            </div>
            <div class="text-h5 text-weight-medium q-mt-xs">{{ t.valor }}</div>
            <div class="text-caption text-grey-6">{{ t.nota || "\u00a0" }}</div>
          </q-card-section>
        </q-card>
      </div>
    </div>
  </div>
</template>

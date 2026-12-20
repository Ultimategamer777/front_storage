<script setup>
  import DiscoServidor from "./components/DiscoServidor.vue";
  import UsoBuckets from "./components/UsoBuckets.vue";
  import { usePanel } from "./composables/usePanel";

  const { tarjetas, porUso, disco, isLoading } = usePanel();
</script>

<template>
  <div class="q-ma-lg q-pt-xs">
    <div class="row q-col-gutter-lg">
      <div v-for="t in tarjetas" :key="t.titulo" class="col-12 col-sm-4">
        <q-card flat class="shadow_custom tarjeta-resumen">
          <q-card-section class="row items-center no-wrap">
            <q-avatar :color="t.color" text-color="white" size="52px" :icon="t.icono" />
            <div class="q-ml-md">
              <div class="text-grey-7 text-uppercase text-weight-bold" style="font-size: 13px">{{ t.titulo }}</div>
              <div class="text-h5 text-weight-medium">{{ t.valor }}</div>
            </div>
          </q-card-section>
        </q-card>
      </div>

      <DiscoServidor v-if="disco" :info="disco" />
      <UsoBuckets :buckets="porUso" :cargando="isLoading" />
    </div>
  </div>
</template>

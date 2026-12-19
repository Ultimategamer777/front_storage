<script setup>
  import { bytes } from "src/utils/formato";
  import GraficaBarras from "./components/GraficaBarras.vue";
  import TarjetasMetricas from "./components/TarjetasMetricas.vue";
  import RankingConsumo from "./components/RankingConsumo.vue";
  import { useMetricas } from "./composables/useMetricas";

  const {
    authStore, elegido, opciones, dias, periodos, data, isFetching, numero,
    tarjetas, trafico, actividad, ranking, filas, columnas, volver,
  } = useMetricas();
</script>

<template>
  <div class="q-ma-lg q-pt-xs">
    <div class="row q-col-gutter-lg">
      <div class="col-12 row items-center q-col-gutter-sm q-pb-none">
        <div class="col-auto">
          <q-btn round flat color="primary" icon="arrow_back" :to="volver"><q-tooltip>Volver</q-tooltip></q-btn>
        </div>
        <div class="col text-h6 text-grey-7">Métricas{{ elegido ? ` · ${elegido}` : "" }}</div>
        <div v-if="authStore.esAdmin" class="col-12 col-sm-3">
          <q-select v-model="elegido" :options="opciones" emit-value map-options outlined dense label="Bucket" />
        </div>
        <div class="col-auto">
          <q-btn-toggle v-model="dias" :options="periodos" unelevated no-caps toggle-color="primary" />
        </div>
      </div>

      <TarjetasMetricas :tarjetas="tarjetas" />

      <template v-if="dias > 1">
        <div class="col-12 col-md-6">
          <q-card flat class="shadow_custom full-height">
            <q-card-section>
              <div class="text-grey-7 text-h6 q-mb-sm">Tráfico por día</div>
              <GraficaBarras :dias="trafico" :series="['Entrada', 'Salida']" :formato="bytes" :base="1024" />
            </q-card-section>
          </q-card>
        </div>
        <div class="col-12 col-md-6">
          <q-card flat class="shadow_custom full-height">
            <q-card-section>
              <div class="text-grey-7 text-h6 q-mb-sm">Actividad por día</div>
              <GraficaBarras :dias="actividad" :series="['Subidas', 'Descargas']" :formato="numero" />
            </q-card-section>
          </q-card>
        </div>
      </template>

      <RankingConsumo v-if="!elegido && ranking.length" :ranking="ranking" @elegir="elegido = $event" />

      <div class="col-12">
        <q-card flat class="shadow_custom">
          <q-table
            :key="elegido ? 'dias' : 'buckets'"
            flat
            :title="elegido ? 'Detalle por día' : 'Detalle por bucket'"
            title-class="text-grey-7 text-h6"
            :rows="filas"
            :columns="columnas"
            :row-key="elegido ? 'day' : 'name'"
            :loading="isFetching && !data"
            :pagination="{ rowsPerPage: 10 }"
            no-data-label="Aún no hay buckets"
            @row-click="(_, fila) => fila.name && (elegido = fila.name)"
          />
        </q-card>
      </div>
    </div>
  </div>
</template>

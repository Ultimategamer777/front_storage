<script setup>
  import { bytes } from "src/utils/formato";

  defineProps({ info: { type: Object, required: true } });

  const porcentaje = (n, total) => `${(n / total) * 100}%`;
  const plazo = (dias) => (dias > 365 ? "más de 1 año" : dias >= 1 ? `~${Math.floor(dias)} días` : "menos de 1 día");
</script>

<template>
  <div class="col-12">
    <q-card flat class="shadow_custom">
      <q-card-section class="row items-center no-wrap">
        <div class="text-grey-7 text-h6">Disco del servidor</div>
        <q-badge :color="info.color" class="q-ml-md q-pa-xs text-weight-bold">{{ info.estado }}</q-badge>
        <q-space />
        <div class="text-subtitle1">
          <b>{{ Math.round(info.pct * 100) }}%</b> usado · {{ bytes(info.libre) }} libres de {{ bytes(info.total) }}
        </div>
      </q-card-section>

      <q-card-section class="q-pt-none">
        <div class="row no-wrap rounded-borders overflow-hidden bg-grey-3" style="height: 14px">
          <div class="bg-primary" :style="{ width: porcentaje(info.mios, info.total) }" />
          <div class="bg-grey-6" :style="{ width: porcentaje(info.otros, info.total) }" />
        </div>
        <div class="row q-gutter-md q-mt-sm text-caption text-grey-8">
          <span><q-icon name="circle" color="primary" size="10px" /> Archivos {{ bytes(info.mios) }}</span>
          <span><q-icon name="circle" color="grey-6" size="10px" /> Sistema y otros {{ bytes(info.otros) }}</span>
          <span><q-icon name="circle" color="grey-4" size="10px" /> Libre {{ bytes(info.libre) }}</span>
        </div>
        <div v-if="info.diasLleno !== null" class="q-mt-sm text-body2">
          Suben ~{{ bytes(info.porDia) }} por día (últimos 7 días): a este ritmo el disco se llena en
          <b>{{ plazo(info.diasLleno) }}</b>.
        </div>
      </q-card-section>
    </q-card>
  </div>
</template>

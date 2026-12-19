<script setup>
  import { bytes } from "src/utils/formato";

  defineProps({ ranking: { type: Array, required: true } });
  const emit = defineEmits(["elegir"]);
</script>

<template>
  <div class="col-12">
    <q-card flat class="shadow_custom">
      <q-card-section class="q-pb-sm">
        <div class="text-grey-7 text-h6">Quién consume más</div>
        <div class="text-caption text-grey-6">Tráfico de entrada y salida del periodo</div>
      </q-card-section>
      <q-list>
        <q-item v-for="b in ranking" :key="b.name" clickable @click="emit('elegir', b.name)">
          <q-item-section style="max-width: 180px"><q-item-label lines="1">{{ b.name }}</q-item-label></q-item-section>
          <q-item-section>
            <q-linear-progress :value="b.trafico / ranking[0].trafico" color="primary" track-color="transparent" size="14px" rounded />
          </q-item-section>
          <q-item-section side style="min-width: 90px">{{ bytes(b.trafico) }}</q-item-section>
        </q-item>
      </q-list>
    </q-card>
  </div>
</template>

<script setup>
  import { bytes } from "src/utils/formato";

  // cuota 0 = ilimitado
  const props = defineProps({
    usado: { type: Number, required: true },
    cuota: { type: Number, required: true },
  });

  const pct = computed(() => (props.cuota ? props.usado / props.cuota : 0));
  const texto = computed(() => (props.usado && pct.value < 0.01 ? "<1" : Math.round(pct.value * 100)));
  const color = computed(() => (pct.value >= 0.95 ? "negative" : pct.value >= 0.8 ? "warning" : "positive"));
</script>

<template>
  <div style="min-width: 180px">
    <template v-if="cuota">
      <div class="row justify-between no-wrap text-caption">
        <span>{{ bytes(usado) }} de {{ bytes(cuota) }}</span>
        <span class="text-weight-bold q-ml-sm">{{ texto }}%</span>
      </div>
      <q-linear-progress :value="Math.min(pct, 1)" rounded size="8px" :color="color" track-color="grey-4" />
    </template>
    <div v-else class="text-caption row items-center justify-center no-wrap">
      {{ bytes(usado) }} <q-icon name="all_inclusive" class="q-mx-xs" /> Ilimitado
    </div>
  </div>
</template>

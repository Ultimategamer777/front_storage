<script setup>
  // Columnas por día con dos series de la misma unidad (un solo eje).
  import { fecha } from "src/utils/formato";

  const props = defineProps({
    dias: { type: Array, required: true },    // [{ day, valores: [] }]
    series: { type: Array, required: true },
    formato: { type: Function, required: true },
    base: { type: Number, default: 0 },       // 1024 para bytes
  });

  // tope "redondo" del eje, en la unidad que toque
  const tope = computed(() => {
    const max = Math.max(0, ...props.dias.flatMap((d) => d.valores));
    const unidad = props.base ? props.base ** Math.floor(Math.log(Math.max(max, 1)) / Math.log(props.base)) : 1;
    const v = Math.max(max / unidad, 2);
    const pot = 10 ** Math.floor(Math.log10(v));
    return [1, 2, 4, 6, 10].map((n) => n * pot).find((n) => n >= v) * unidad;
  });
  const marcas = computed(() => [tope.value, tope.value / 2, 0]);
  const alto = (v) => (v ? `max(2px, ${(v / tope.value) * 100}%)` : "0");
  const dia = (d) => fecha(`${d}T00:00`, false);
  // con muchos días solo se rotula uno de cada tantos, terminando en hoy
  const salto = computed(() => Math.ceil(props.dias.length / 6));
</script>

<template>
  <div class="grafica">
    <div class="row q-gutter-x-md q-mb-sm">
      <div v-for="(s, i) in series" :key="s" class="row items-center no-wrap text-grey-7">
        <span class="muestra q-mr-xs" :class="`serie-${i + 1}`" />{{ s }}
      </div>
    </div>

    <div class="row no-wrap">
      <div class="eje column justify-between items-end q-pr-sm text-grey-6">
        <span v-for="m in marcas" :key="m">{{ formato(m) }}</span>
      </div>
      <div class="col plano">
        <div class="linea" style="top: 0" />
        <div class="linea" style="top: 50%" />
        <div class="linea" style="top: 100%" />
        <div class="row no-wrap full-height">
          <div v-for="d in dias" :key="d.day" class="col banda row no-wrap items-end justify-center">
            <div v-for="(v, i) in d.valores" :key="i" class="barra" :class="`serie-${i + 1}`" :style="{ height: alto(v) }" />
            <q-tooltip anchor="top middle" self="bottom middle">
              <div class="text-weight-bold">{{ dia(d.day) }}</div>
              <div v-for="(v, i) in d.valores" :key="i">{{ series[i] }}: {{ formato(v) }}</div>
            </q-tooltip>
          </div>
        </div>
      </div>
    </div>

    <div class="row no-wrap text-grey-6 rotulos">
      <div class="eje q-pr-sm" />
      <div v-for="(d, i) in dias" :key="d.day" class="col rotulo">
        <span v-if="(dias.length - 1 - i) % salto === 0">{{ dia(d.day).slice(0, 5) }}</span>
      </div>
    </div>
  </div>
</template>

<style scoped>
  .grafica {
    --serie-1: #257de0;
    --serie-2: #f47230;
    font-size: 12px;
  }
  .body--dark .grafica {
    --serie-1: #338ced;
    --serie-2: #e76624;
  }
  .serie-1 { background: var(--serie-1); }
  .serie-2 { background: var(--serie-2); }
  .muestra { width: 10px; height: 10px; border-radius: 3px; flex: none; }
  .eje { width: 68px; flex: none; white-space: nowrap; }
  .plano { position: relative; height: 190px; }
  .linea { position: absolute; left: 0; right: 0; border-top: 1px solid rgba(128, 128, 128, 0.18); }
  .banda { position: relative; gap: 2px; min-width: 0; padding: 0 2px; }
  .banda:hover { background: rgba(128, 128, 128, 0.1); }
  .barra { flex: 1 1 0; max-width: 24px; min-width: 1px; border-radius: 4px 4px 0 0; }
  .rotulos { margin-top: 4px; }
  .rotulo { position: relative; height: 16px; min-width: 0; }
  .rotulo span { position: absolute; left: 50%; transform: translateX(-50%); white-space: nowrap; }
</style>

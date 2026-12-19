<script setup>
  defineProps({ subidas: { type: Array, required: true } });
</script>

<template>
  <div v-if="subidas.length" class="col-12">
    <q-card flat class="shadow_custom">
      <q-list separator dense>
        <q-item v-for="(s, i) in subidas" :key="i">
          <q-item-section>
            <q-item-label>{{ s.nombre }}</q-item-label>
            <q-linear-progress
              :value="s.listo ? 1 : s.progreso"
              :color="s.error ? 'negative' : s.listo ? 'positive' : 'primary'"
              rounded
              size="6px"
              class="q-mt-xs"
            />
            <q-item-label v-if="s.error" caption class="text-negative">{{ s.error }}</q-item-label>
          </q-item-section>
          <q-item-section side>
            <q-icon v-if="s.listo" name="check_circle" color="positive" />
            <q-icon v-else-if="s.error" name="error" color="negative" />
            <span v-else class="text-caption">{{ Math.round(s.progreso * 100) }}%</span>
          </q-item-section>
        </q-item>
      </q-list>
    </q-card>
  </div>
</template>

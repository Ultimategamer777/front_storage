<script setup>
  import BarraUso from "src/components/BarraUso.vue";

  defineProps({
    buckets: { type: Array, required: true },
    cargando: Boolean,
  });
</script>

<template>
  <div class="col-12">
    <q-card flat class="shadow_custom">
      <q-card-section>
        <div class="text-grey-7 text-h6">Uso por bucket</div>
      </q-card-section>

      <q-inner-loading :showing="cargando" color="primary" />

      <q-list separator>
        <q-item v-for="b in buckets" :key="b.name" clickable :to="`/buckets/${b.name}`">
          <q-item-section avatar>
            <q-icon :name="b.public ? 'public' : 'lock'" :color="b.public ? 'teal' : 'grey-6'" />
          </q-item-section>
          <q-item-section>
            <q-item-label>{{ b.name }}</q-item-label>
            <q-item-label caption>{{ b.objects.toLocaleString('es') }} archivos</q-item-label>
          </q-item-section>
          <q-item-section side style="min-width: 200px">
            <BarraUso :usado="b.bytes" :cuota="b.quota" />
          </q-item-section>
        </q-item>
        <q-item v-if="!cargando && !buckets.length">
          <q-item-section class="text-grey-6 text-center q-pa-md">Aún no hay buckets.</q-item-section>
        </q-item>
      </q-list>
    </q-card>
  </div>
</template>

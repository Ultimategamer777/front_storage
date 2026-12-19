<script setup>
  import useHelpers from "src/composables/useHelpers";
  import { useBuckets } from "src/composables/useBuckets";
  import { useClaves } from "../composables/useClaves";

  const { authStore } = useHelpers();
  const { buckets } = useBuckets();
  const { crear } = useClaves();

  const dialogCrear = ref(false);
  const bucketNueva = ref("");
  const opcionesBucket = computed(() => [
    { label: "Global (todos los buckets)", value: "" },
    ...buckets.value.map((b) => ({ label: b.name, value: b.name })),
  ]);

  const onCreated = (filtro) => {
    bucketNueva.value = authStore.esAdmin ? filtro : authStore.user?.bucket ?? "";
    dialogCrear.value = true;
  };

  const onSubmit = async () => {
    if (await crear(bucketNueva.value)) dialogCrear.value = false;
  };

  defineExpose({ onCreated });
</script>

<template>
  <q-dialog v-model="dialogCrear">
    <q-card style="width: 420px; max-width: 95vw">
      <q-form @submit="onSubmit">
        <q-card-section class="text-h6 text-grey-7">Nueva clave de acceso</q-card-section>
        <q-card-section>
          <q-select
            v-if="authStore.esAdmin"
            v-model="bucketNueva"
            :options="opcionesBucket"
            emit-value
            map-options
            outlined
            label="Acceso a"
            hint="Una clave por bucket aísla a cada ISP"
          />
          <div v-else class="text-grey-7">
            Se creará una clave para tu bucket <b>{{ authStore.user?.bucket }}</b>.
          </div>
        </q-card-section>
        <q-card-actions align="right" class="q-pa-md">
          <q-btn flat color="blue-grey-8" label="Cancelar" v-close-popup />
          <q-btn unelevated color="primary" label="Crear" type="submit" />
        </q-card-actions>
      </q-form>
    </q-card>
  </q-dialog>
</template>

<script setup>
  import useHelpers from "src/composables/useHelpers";
  import { useBuckets } from "src/composables/useBuckets";
  import { useQuasar } from "quasar";
  import MenuAccionesFila from "src/components/MenuAccionesFila.vue";
  import FormClave from "./components/FormClave.vue";
  import DatosConexion from "./components/DatosConexion.vue";
  import { useClaves } from "./composables/useClaves";
  import { usePaginado } from "src/composables/usePaginado";

  const $q = useQuasar();
  const route = useRoute();
  const { authStore } = useHelpers();
  const { buckets } = useBuckets();

  // Filtro por bucket (el ISP siempre ve solo el suyo)
  const filtroBucket = ref(route.query.bucket || "");
  const { rows, loading, filter, pagination, onRequest } = usePaginado(
    "claves", "/_admin/keys", computed(() => ({ bucket: filtroBucket.value }))
  );
  const { copiar, eliminar } = useClaves();

  const refFormClave = ref(null);

  const columns = [
    { name: "bucket",    label: "Bucket",           field: "bucket", align: "left" },
    { name: "accessKey", label: "Access Key ID",    field: "accessKey", align: "left" },
    { name: "secretKey", label: "Secret Access Key", field: "secretKey", align: "left" },
    { name: "acciones",  label: "Acciones", align: "center" },
  ];
  const columnasTabla = computed(() =>
    $q.screen.xs ? columns.map((c) => (c.name === "acciones" ? { ...c, label: "" } : c)) : columns
  );

  // secretos visibles
  const visibles = ref({});

  const acciones = (c) => [
    { label: "Copiar Access Key", icon: "content_copy", onClick: () => copiar(c.accessKey, "Access Key") },
    { label: "Copiar Secret", icon: "key", onClick: () => copiar(c.secretKey, "Secret") },
    { label: "Eliminar", icon: "delete", color: "red-6", onClick: () => eliminar(c) },
  ];
</script>

<template>
  <div class="q-ma-lg q-pt-xs">
    <div class="row q-col-gutter-lg">
      <div class="col-12">
        <q-card flat class="shadow_custom">
          <q-table
            class="tabla-acciones-fija"
            :rows="rows"
            :columns="columnasTabla"
            :loading="loading"
            row-key="accessKey"
            :filter="filter"
            v-model:pagination="pagination"
            :rows-per-page-options="[10, 15, 20, 0]"
            @request="onRequest"
            no-data-label="No hay claves"
          >
            <template v-slot:loading>
              <q-inner-loading showing color="primary" />
            </template>

            <template v-slot:header="props">
              <q-tr :props="props" style="height: 60px">
                <q-th
                  v-for="col in props.cols"
                  :key="col.name"
                  :props="props"
                  class="text-grey-7 text-weight-bold text-uppercase"
                  style="font-size: 13px"
                >
                  {{ col.label }}
                </q-th>
              </q-tr>
            </template>

            <template v-slot:top-left>
              <label class="text-grey-7 text-h6">Claves de acceso (S3)</label>
            </template>

            <template v-slot:top-right>
              <q-select
                v-if="authStore.esAdmin"
                v-model="filtroBucket"
                :options="[{ label: 'Todos', value: '' }, ...buckets.map((b) => ({ label: b.name, value: b.name }))]"
                emit-value
                map-options
                outlined
                dense
                options-dense
                label="Bucket"
                class="q-mr-sm"
                style="min-width: 180px"
              />
              <q-btn v-if="!$q.screen.xs" outline color="primary" label="Nueva clave" class="q-mr-sm" @click="refFormClave.onCreated(filtroBucket)" />
              <q-input outlined dense debounce="300" v-model.trim="filter" placeholder="Buscar...">
                <template v-slot:append><q-icon name="search" /></template>
              </q-input>
            </template>

            <template v-slot:body-cell-bucket="props">
              <q-td :props="props">
                <q-chip v-if="!props.row.bucket" dense color="orange" text-color="white">Global</q-chip>
                <span v-else>{{ props.row.bucket }}</span>
              </q-td>
            </template>

            <template v-slot:body-cell-secretKey="props">
              <q-td :props="props">
                <code>{{ visibles[props.row.accessKey] ? props.row.secretKey : "•".repeat(24) }}</code>
                <q-btn
                  flat round dense size="sm" color="grey-7"
                  :icon="visibles[props.row.accessKey] ? 'visibility_off' : 'visibility'"
                  @click="visibles[props.row.accessKey] = !visibles[props.row.accessKey]"
                />
              </q-td>
            </template>

            <template v-slot:body-cell-acciones="props">
              <q-td :props="props">
                <MenuAccionesFila v-if="$q.screen.xs" :acciones="acciones(props.row)" />
                <template v-else>
                  <q-btn flat round dense color="primary" icon="content_copy" @click="copiar(props.row.accessKey, 'Access Key')">
                    <q-tooltip>Copiar Access Key</q-tooltip>
                  </q-btn>
                  <q-btn flat round dense color="primary" icon="key" @click="copiar(props.row.secretKey, 'Secret')">
                    <q-tooltip>Copiar Secret</q-tooltip>
                  </q-btn>
                  <q-btn flat round dense color="red-6" icon="delete" @click="eliminar(props.row)">
                    <q-tooltip>Eliminar</q-tooltip>
                  </q-btn>
                </template>
              </q-td>
            </template>
          </q-table>
        </q-card>
      </div>

      <DatosConexion :bucket="filtroBucket" />
    </div>

    <q-page-sticky v-if="$q.screen.xs" position="bottom-right" :offset="[18, 18]">
      <q-btn fab icon="add" color="primary" @click="refFormClave.onCreated(filtroBucket)" />
    </q-page-sticky>

    <FormClave ref="refFormClave" />
  </div>
</template>

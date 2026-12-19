<script setup>
  import useHelpers from "src/composables/useHelpers";
  import { useBuckets } from "src/composables/useBuckets";
  import { fecha } from "src/utils/formato";
  import { useQuasar } from "quasar";
  import MenuAccionesFila from "src/components/MenuAccionesFila.vue";
  import BarraUso from "src/components/BarraUso.vue";
  import FormBucket from "./components/FormBucket.vue";
  import { useBucket } from "./composables/useBucket";

  const $q = useQuasar();
  const router = useRouter();
  const { authStore } = useHelpers();
  const { buckets, isLoading } = useBuckets();
  const { eliminar } = useBucket();

  const refFormBucket = ref(null);

  const columns = [
    { name: "name",    label: "Bucket",    field: "name",    align: "left" },
    { name: "acceso",  label: "Acceso",    field: "public",  align: "center" },
    { name: "objects", label: "Archivos",  field: "objects", align: "center", format: (v) => v.toLocaleString("es") },
    { name: "uso",     label: "Uso",       field: "bytes",   align: "center" },
    { name: "created", label: "Creado",    field: "created", align: "center", format: (v) => fecha(v, false) },
    { name: "acciones", label: "Acciones", align: "center" },
  ];
  const columnasTabla = computed(() =>
    $q.screen.xs ? columns.map((c) => (c.name === "acciones" ? { ...c, label: "" } : c)) : columns
  );

  const filter = ref("");
  const pagination = ref({ rowsPerPage: 10 });

  const acciones = (b) => [
    { label: "Explorar archivos", icon: "folder_open", onClick: () => router.push(`/buckets/${b.name}`) },
    { label: "Métricas", icon: "bar_chart", onClick: () => router.push({ name: "index.metricas", query: { bucket: b.name } }) },
    { label: "Claves de acceso", icon: "vpn_key", onClick: () => router.push({ name: "index.claves", query: { bucket: b.name } }) },
    { label: "Eliminar bucket", icon: "delete", color: "red-6", show: authStore.esAdmin, onClick: () => eliminar(b) },
  ];
</script>

<template>
  <div class="q-ma-lg q-pt-xs">
    <div class="row q-col-gutter-lg">
      <div class="col-12">
        <q-card flat class="shadow_custom">
          <q-table
            class="tabla-acciones-fija"
            title-class="text-grey-7 text-h6"
            :rows="buckets"
            :loading="isLoading"
            :columns="columnasTabla"
            row-key="name"
            :filter="filter"
            v-model:pagination="pagination"
            no-data-label="No hay buckets"
            :table-row-class-fn="() => 'cursor-pointer'"
            @row-click="(_, row) => router.push(`/buckets/${row.name}`)"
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
              <label class="text-grey-7 text-h6">Buckets</label>
            </template>

            <template v-slot:top-right>
              <q-btn outline color="primary" icon="bar_chart" :label="$q.screen.xs ? undefined : 'Métricas'" class="q-mr-xs" to="/metricas">
                <q-tooltip>Métricas de todos los buckets</q-tooltip>
              </q-btn>
              <q-btn
                v-if="authStore.esAdmin && !$q.screen.xs"
                outline
                color="primary"
                label="Agregar Bucket"
                class="q-mr-xs"
                @click="refFormBucket.onCreated()"
              />
              <q-input
                :style="$q.screen.width > 700 || 'width: 60%'"
                outlined
                dense
                debounce="300"
                v-model.trim="filter"
                placeholder="Buscar..."
              >
                <template v-slot:append><q-icon name="search" /></template>
              </q-input>
            </template>

            <template v-slot:body-cell-name="props">
              <q-td :props="props">
                <router-link :to="`/buckets/${props.row.name}`" class="text-primary text-weight-medium" style="text-decoration: none">
                  {{ props.row.name }}
                </router-link>
              </q-td>
            </template>

            <template v-slot:body-cell-acceso="props">
              <q-td :props="props">
                <q-chip dense :color="props.row.public ? 'teal' : 'grey-6'" text-color="white">
                  {{ props.row.public ? "Público" : "Privado" }}
                </q-chip>
              </q-td>
            </template>

            <template v-slot:body-cell-uso="props">
              <q-td :props="props">
                <BarraUso :usado="props.row.bytes" :cuota="props.row.quota" />
              </q-td>
            </template>

            <template v-slot:body-cell-acciones="props">
              <q-td :props="props" @click.stop>
                <MenuAccionesFila v-if="$q.screen.xs" :acciones="acciones(props.row)" />
                <template v-else>
                  <q-btn flat round dense color="primary" icon="folder_open" @click="router.push(`/buckets/${props.row.name}`)">
                    <q-tooltip>Explorar archivos</q-tooltip>
                  </q-btn>
                  <q-btn flat round dense color="primary" icon="bar_chart" @click="router.push({ name: 'index.metricas', query: { bucket: props.row.name } })">
                    <q-tooltip>Métricas</q-tooltip>
                  </q-btn>
                  <q-btn flat round dense color="primary" icon="vpn_key" @click="router.push({ name: 'index.claves', query: { bucket: props.row.name } })">
                    <q-tooltip>Claves de acceso</q-tooltip>
                  </q-btn>
                  <q-btn v-if="authStore.esAdmin" flat round dense color="negative" icon="delete" @click="eliminar(props.row)">
                    <q-tooltip>Eliminar bucket</q-tooltip>
                  </q-btn>
                </template>
              </q-td>
            </template>
          </q-table>
        </q-card>
      </div>
    </div>

    <q-page-sticky v-if="$q.screen.xs && authStore.esAdmin" position="bottom-right" :offset="[18, 18]">
      <q-btn fab icon="add" color="primary" @click="refFormBucket.onCreated()" />
    </q-page-sticky>

    <FormBucket ref="refFormBucket" />
  </div>
</template>

<script setup>
  import useHelpers from "src/composables/useHelpers";
  import { fecha } from "src/utils/formato";
  import { useQuasar } from "quasar";
  import MenuAccionesFila from "src/components/MenuAccionesFila.vue";
  import FormUsuario from "./components/FormUsuario.vue";
  import { useUsuario, useListaUsuarios } from "./composables/useUsuario";

  const $q = useQuasar();
  const { authStore } = useHelpers();
  const { usuarios, isLoading } = useListaUsuarios();
  const { restablecer, eliminar } = useUsuario();

  const refFormUsuario = ref(null);

  const columns = [
    { name: "email",    label: "Correo",  field: "email",   align: "left" },
    { name: "role",     label: "Rol",     field: "role",    align: "center" },
    { name: "bucket",   label: "Bucket",  field: "bucket",  align: "center", format: (v) => v || "—" },
    { name: "created",  label: "Creado",  field: "created", align: "center", format: (v) => fecha(v, false) },
    { name: "acciones", label: "Acciones", align: "center" },
  ];
  const columnasTabla = computed(() =>
    $q.screen.xs ? columns.map((c) => (c.name === "acciones" ? { ...c, label: "" } : c)) : columns
  );
  const filter = ref("");
  const pagination = ref({ rowsPerPage: 10 });

  const esYo = (u) => u.id === authStore.user?.id;

  const acciones = (u) => [
    { label: "Restablecer contraseña", icon: "lock_reset", onClick: () => restablecer(u) },
    { label: "Eliminar", icon: "delete", color: "red-6", show: !esYo(u), onClick: () => eliminar(u) },
  ];
</script>

<template>
  <div class="q-ma-lg q-pt-xs">
    <div class="row q-col-gutter-lg">
      <div class="col-12">
        <q-card flat class="shadow_custom">
          <q-table
            class="tabla-acciones-fija"
            :rows="usuarios"
            :columns="columnasTabla"
            :loading="isLoading"
            row-key="id"
            :filter="filter"
            v-model:pagination="pagination"
            no-data-label="No hay usuarios"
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
              <label class="text-grey-7 text-h6">Usuarios</label>
            </template>

            <template v-slot:top-right>
              <q-btn v-if="!$q.screen.xs" outline color="primary" label="Agregar Usuario" class="q-mr-xs" @click="refFormUsuario.onCreated()" />
              <q-input
                :style="$q.screen.width > 700 || 'width: 70%'"
                outlined
                dense
                debounce="300"
                v-model.trim="filter"
                placeholder="Buscar..."
              >
                <template v-slot:append><q-icon name="search" /></template>
              </q-input>
            </template>

            <template v-slot:body-cell-role="props">
              <q-td :props="props">
                <q-chip dense :color="props.row.role === 'admin' ? 'primary' : 'teal'" text-color="white">
                  {{ props.row.role === "admin" ? "Administrador" : "ISP" }}
                </q-chip>
              </q-td>
            </template>

            <template v-slot:body-cell-acciones="props">
              <q-td :props="props">
                <MenuAccionesFila v-if="$q.screen.xs" :acciones="acciones(props.row)" />
                <template v-else>
                  <q-btn flat round dense color="primary" icon="lock_reset" @click="restablecer(props.row)">
                    <q-tooltip>Restablecer contraseña</q-tooltip>
                  </q-btn>
                  <q-btn v-if="!esYo(props.row)" flat round dense color="red-6" icon="delete" @click="eliminar(props.row)">
                    <q-tooltip>Eliminar</q-tooltip>
                  </q-btn>
                </template>
              </q-td>
            </template>
          </q-table>
        </q-card>
      </div>
    </div>

    <q-page-sticky v-if="$q.screen.xs" position="bottom-right" :offset="[18, 18]">
      <q-btn fab icon="add" color="primary" @click="refFormUsuario.onCreated()" />
    </q-page-sticky>

    <FormUsuario ref="refFormUsuario" />
  </div>
</template>

<script setup>
  import useHelpers from "src/composables/useHelpers";
  import { bytes, fecha } from "src/utils/formato";
  import { useQuasar } from "quasar";
  import MenuAccionesFila from "src/components/MenuAccionesFila.vue";
  import BarraUso from "src/components/BarraUso.vue";
  import MiniaturaArchivo from "./components/MiniaturaArchivo.vue";
  import AjustesBucket from "./components/AjustesBucket.vue";
  import VistaArchivo from "./components/VistaArchivo.vue";
  import ListaSubidas from "./components/ListaSubidas.vue";
  import { useArchivos } from "./composables/useArchivos";
  import { useSubidas } from "./composables/useSubidas";
  import { useDescargas, esVisible } from "./composables/useDescargas";

  const $q = useQuasar();
  const { authStore } = useHelpers();
  const {
    bucket, prefijo, actual, filas, cargando, hayMas, filter, migas,
    cargar, irA, nuevaCarpeta, eliminar, eliminarCarpeta, refrescar,
  } = useArchivos();
  const { arrastrando, subidas, alElegir, alSoltar } = useSubidas({
    bucket, prefijo, actual,
    alTerminar: async () => { await cargar(); refrescar(); },
  });
  const { descargar, copiarEnlace } = useDescargas(bucket);

  const ajustes = ref(false);
  const esPublico = computed(() => !!actual.value?.public);
  const inputArchivos = ref(null);
  const inputCarpeta = ref(null);
  const refVista = ref(null);
  const ver = (f) => refVista.value.onVer(f);

  const columns = [
    { name: "nombre",   label: "Nombre",      field: "nombre", align: "left", sortable: true },
    { name: "tipo",     label: "Tipo",        field: "contentType", align: "center" },
    { name: "size",     label: "Tamaño",      field: "size", align: "center", format: (v) => (v == null ? "" : bytes(v)) },
    { name: "modified", label: "Modificado",  field: "modified", align: "center", format: (v) => (v ? fecha(v) : "") },
    { name: "acciones", label: "Acciones",    align: "center" },
  ];
  const columnasTabla = computed(() =>
    $q.screen.xs
      ? columns.filter((c) => !["tipo", "modified"].includes(c.name)).map((c) => (c.name === "acciones" ? { ...c, label: "" } : c))
      : columns
  );
  const pagination = ref({ rowsPerPage: 0 });

  const iconoDe = (f) => {
    const t = f.contentType ?? "";
    if (f.tipo === "carpeta") return "folder";
    if (t.startsWith("image/")) return "image";
    if (t.startsWith("video/")) return "movie";
    if (t.startsWith("audio/")) return "audiotrack";
    if (t === "application/pdf") return "picture_as_pdf";
    if (t.startsWith("text/")) return "article";
    return "description";
  };

  const acciones = (f) =>
    f.tipo === "carpeta"
      ? [
          { label: "Abrir", icon: "folder_open", onClick: () => irA(f.key) },
          { label: "Eliminar carpeta", icon: "delete", color: "red-6", onClick: () => eliminarCarpeta(f) },
        ]
      : [
          { label: "Ver", icon: "visibility", show: esVisible(f), onClick: () => ver(f) },
          { label: "Descargar", icon: "download", onClick: () => descargar(f) },
          { label: "Copiar enlace", icon: "link", show: esPublico.value, onClick: () => copiarEnlace(f) },
          { label: "Eliminar", icon: "delete", color: "red-6", onClick: () => eliminar(f) },
        ];
</script>

<template>
  <div class="q-ma-lg q-pt-xs">
    <div class="row q-col-gutter-lg">
      <div class="col-12 row items-center q-col-gutter-sm q-pb-none">
        <q-breadcrumbs class="col" style="min-width: 0">
          <q-breadcrumbs-el v-for="m in migas" :key="m.label + m.key" :label="m.label" :icon="m.icon" :to="m.to" />
        </q-breadcrumbs>
        <div class="col-auto row items-center no-wrap q-gutter-x-sm">
          <BarraUso v-if="actual && !$q.screen.xs" :usado="actual.bytes" :cuota="actual.quota" />
          <q-btn round unelevated text-color="primary" class="btn-suave" icon="bar_chart" :to="{ name: 'index.metricas', query: { bucket } }">
            <q-tooltip>Métricas de este bucket</q-tooltip>
          </q-btn>
          <q-btn round unelevated text-color="primary" class="btn-suave" icon="vpn_key" :to="{ name: 'index.claves', query: { bucket } }">
            <q-tooltip>Claves de acceso de este bucket</q-tooltip>
          </q-btn>
          <q-btn v-if="authStore.esAdmin && actual" round unelevated text-color="primary" class="btn-suave gira" icon="settings" @click="ajustes = true">
            <q-tooltip>Ajustes del bucket</q-tooltip>
          </q-btn>
        </div>
        <div v-if="actual && $q.screen.xs" class="col-12"><BarraUso :usado="actual.bytes" :cuota="actual.quota" /></div>
      </div>

      <div class="col-12">
        <q-card
          flat
          class="shadow_custom"
          @dragover.prevent="arrastrando = true"
          @dragleave.prevent="arrastrando = false"
          @drop.prevent="alSoltar"
          :style="arrastrando ? 'outline: 2px dashed var(--q-primary); outline-offset: -6px' : ''"
        >
          <q-table
            class="tabla-acciones-fija"
            :rows="filas"
            :columns="columnasTabla"
            :loading="cargando"
            row-key="key"
            :filter="filter"
            v-model:pagination="pagination"
            hide-pagination
          >
            <template v-slot:no-data>
              <div v-if="!cargando" class="full-width column items-center q-pa-xl text-grey-6">
                <q-icon name="cloud_upload" size="64px" color="primary" />
                <div class="text-h6 q-mt-sm">{{ filter ? "Sin resultados" : "Suelta tus archivos aquí" }}</div>
                <template v-if="!filter">
                  <div class="q-mb-md text-center">o súbelos desde tu equipo. Puedes arrastrar carpetas completas.</div>
                  <div class="row q-gutter-sm">
                    <q-btn unelevated color="primary" icon="upload" label="Subir archivos" @click="inputArchivos?.click()" />
                    <q-btn outline color="primary" icon="drive_folder_upload" label="Subir carpeta" @click="inputCarpeta?.click()" />
                  </div>
                </template>
              </div>
            </template>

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

            <template v-slot:top>
              <div class="row items-center q-col-gutter-sm full-width">
                <input ref="inputArchivos" type="file" multiple hidden @change="alElegir" />
                <input ref="inputCarpeta" type="file" webkitdirectory hidden @change="alElegir" />
                <div class="col-auto">
                  <q-btn-dropdown unelevated color="primary" icon="upload" label="Subir" :disable="!bucket" auto-close>
                    <q-list style="min-width: 190px">
                      <q-item clickable @click="inputArchivos?.click()">
                        <q-item-section avatar><q-icon name="upload_file" color="primary" /></q-item-section>
                        <q-item-section>Archivos</q-item-section>
                      </q-item>
                      <q-item clickable @click="inputCarpeta?.click()">
                        <q-item-section avatar><q-icon name="drive_folder_upload" color="primary" /></q-item-section>
                        <q-item-section>Carpeta completa</q-item-section>
                      </q-item>
                    </q-list>
                  </q-btn-dropdown>
                </div>
                <div class="col-auto">
                  <q-btn outline color="primary" icon="create_new_folder" :label="$q.screen.xs ? undefined : 'Nueva carpeta'" :disable="!bucket" @click="nuevaCarpeta">
                    <q-tooltip>Nueva carpeta</q-tooltip>
                  </q-btn>
                </div>
                <q-space />
                <div class="col-12 col-sm-4 col-md-3">
                  <q-input outlined dense debounce="300" v-model.trim="filter" placeholder="Buscar en esta carpeta...">
                    <template v-slot:append><q-icon name="search" /></template>
                  </q-input>
                </div>
              </div>
            </template>

            <template v-slot:body-cell-nombre="props">
              <q-td :props="props">
                <div
                  class="row items-center no-wrap"
                  :class="props.row.tipo === 'carpeta' ? 'cursor-pointer text-weight-medium' : ''"
                  @click="props.row.tipo === 'carpeta' && irA(props.row.key)"
                >
                  <MiniaturaArchivo
                    v-if="props.row.tipo === 'archivo'"
                    :key="props.row.key + props.row.modified"
                    :bucket="bucket"
                    :objeto="props.row.key"
                    :tipo="props.row.contentType ?? ''"
                    :icono="iconoDe(props.row)"
                  />
                  <q-icon v-else :name="iconoDe(props.row)" size="22px" color="amber-8" class="q-mr-sm" />
                  <span style="word-break: break-all">{{ props.row.nombre }}</span>
                </div>
              </q-td>
            </template>

            <template v-slot:body-cell-acciones="props">
              <q-td :props="props">
                <MenuAccionesFila v-if="$q.screen.xs" :acciones="acciones(props.row)" />
                <template v-else-if="props.row.tipo === 'carpeta'">
                  <q-btn flat round dense color="primary" icon="folder_open" @click="irA(props.row.key)">
                    <q-tooltip>Abrir</q-tooltip>
                  </q-btn>
                  <q-btn flat round dense color="red-6" icon="delete" @click="eliminarCarpeta(props.row)">
                    <q-tooltip>Eliminar carpeta</q-tooltip>
                  </q-btn>
                </template>
                <template v-else>
                  <q-btn v-if="esVisible(props.row)" flat round dense color="primary" icon="visibility" @click="ver(props.row)">
                    <q-tooltip>Ver</q-tooltip>
                  </q-btn>
                  <q-btn flat round dense color="primary" icon="download" @click="descargar(props.row)">
                    <q-tooltip>Descargar</q-tooltip>
                  </q-btn>
                  <q-btn v-if="esPublico" flat round dense color="primary" icon="link" @click="copiarEnlace(props.row)">
                    <q-tooltip>Copiar enlace público</q-tooltip>
                  </q-btn>
                  <q-btn flat round dense color="red-6" icon="delete" @click="eliminar(props.row)">
                    <q-tooltip>Eliminar</q-tooltip>
                  </q-btn>
                </template>
              </q-td>
            </template>

            <template v-slot:bottom>
              <div class="row items-center full-width justify-between">
                <span class="text-grey-6 text-caption">{{ filas.length }} elementos</span>
                <q-btn v-if="hayMas" flat color="primary" label="Cargar más" :loading="cargando" @click="cargar(true)" />
              </div>
            </template>
          </q-table>
        </q-card>
      </div>

      <ListaSubidas :subidas="subidas" />
    </div>

    <AjustesBucket v-if="actual" v-model="ajustes" :bucket="actual" />

    <VistaArchivo ref="refVista" :bucket="bucket" />
  </div>
</template>

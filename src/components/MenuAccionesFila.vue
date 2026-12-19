<script setup>
/**
 * Acciones de una fila de tabla en el celular: un solo botón redondo que abre un menú con cada acción
 * (ícono + texto). Es el mismo modelo que quedó en Ventas, Retenciones, Personas y Proveedores; en la
 * computadora cada pantalla sigue con sus botones.
 *
 * Uso:
 *   <MenuAccionesFila v-if="$q.screen.xs" :acciones="[
 *     { label: 'Editar', icon: 'edit', onClick: () => editar(row), show: validarPermisos('editar.x') },
 *     { label: 'Eliminar', icon: 'delete', color: 'red-6', onClick: () => eliminar(row), disable: !row.puede },
 *   ]" />
 *
 * Cada acción: label, icon, onClick; opcionales: show (false la oculta), disable, loading, color (del ícono),
 * caption (texto chico debajo).
 */
import { useQuasar } from "quasar";

const props = defineProps({
  acciones: { type: Array, default: () => [] },
});

const $q = useQuasar();
const visibles = computed(() => props.acciones.filter((a) => a && a.show !== false));
const cargando = computed(() => visibles.value.some((a) => a.loading));
const colorIcono = (a) => a.color || ($q.dark.isActive ? "blue-grey-2" : "blue-grey-7");
</script>

<template>
  <q-btn v-if="visibles.length" round color="primary" size="sm" icon="reorder" :loading="cargando">
    <q-menu transition-show="scale" transition-hide="scale" anchor="top left" self="bottom left">
      <q-list style="min-width: 220px">
        <q-item
          v-for="(a, i) in visibles"
          :key="i"
          clickable
          v-close-popup
          :disable="!!a.disable || !!a.loading"
          @click="a.onClick && a.onClick()"
        >
          <q-item-section>
            <q-item-label>{{ a.label }}</q-item-label>
            <q-item-label v-if="a.caption" caption>{{ a.caption }}</q-item-label>
          </q-item-section>
          <q-item-section avatar>
            <q-spinner v-if="a.loading" size="xs" color="blue-grey-5" />
            <q-icon v-else :name="a.icon" size="xs" :color="colorIcono(a)" />
          </q-item-section>
        </q-item>
      </q-list>
    </q-menu>
  </q-btn>
</template>

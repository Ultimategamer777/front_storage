<script setup>
  import { useAuthStorageStore } from "stores/auth-storage";

  const authStore = useAuthStorageStore();
  const route = useRoute();

  // Resaltar por PATH cubre sub-rutas (buckets/:bucket) sin listas a mano.
  const rutaEn = (prefijo) => route.path === prefijo || route.path.startsWith(prefijo + '/');

  // El ISP va directo a su bucket; el admin ve el panel y la lista de buckets
  const links = computed(() =>
    authStore.esAdmin
      ? [
          { title: 'Panel',            icon: 'home',        link: '/',         exact: true },
          { title: 'Buckets',          icon: 'inventory_2', link: '/buckets' },
          { title: 'Claves de acceso', icon: 'vpn_key',     link: '/claves' },
          { title: 'Usuarios',         icon: 'group',       link: '/usuarios' },
        ]
      : [
          { title: 'Mis archivos',     icon: 'folder_open', link: `/buckets/${authStore.user?.bucket}` },
          { title: 'Claves de acceso', icon: 'vpn_key',     link: '/claves' },
        ]
  );
</script>

<template>
  <q-scroll-area style="height: 100%; position: relative">
    <q-list padding class="q-mt-sm">
      <div class="div-show-empresa-name">
        <h5 class="text-center text-weight-medium q-my-none" style="font-size: 18px">
          {{ authStore.esAdmin ? 'Administrador' : 'Bucket:' }}
        </h5>
        <h5
          class="text-center text-weight-medium q-mt-none q-mb-md"
          style="font-size: 15px; color: #a8a4a4; line-height: 20px"
        >
          {{ authStore.esAdmin ? 'Todos los buckets' : authStore.user?.bucket }}
        </h5>
      </div>

      <q-item
        v-for="l in links"
        :key="l.link"
        class="q-ml-sm animated-border q-mb-xs"
        active-class="tab-active"
        :class="[$q.dark.isActive ? 'text-white' : '', !l.exact && rutaEn(l.link) ? 'tab-active' : '']"
        :to="l.link"
        :exact="l.exact"
        clickable
        v-ripple
      >
        <q-item-section avatar>
          <q-icon :name="l.icon" size="24px" />
        </q-item-section>
        <q-item-section>{{ l.title }}</q-item-section>
      </q-item>
    </q-list>
  </q-scroll-area>
</template>

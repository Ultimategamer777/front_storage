<template>
  <q-layout view="lHh LpR lFf" class="app-layout">
    <q-header
      class="shadow_custom q-mx-md q-mt-md q-pt-sm"
      :class="{
        'q-dark': $q.dark.isActive,
        'bg-white': !$q.dark.isActive
      }"
      style="right: 8px; border-radius: 4px"
    >
      <q-toolbar
        class="no-shadow"
        :class="{ 'justify-between q-px-sm': $q.screen.xs }"
      >
        <q-btn
          flat
          dense
          round
          icon="menu"
          aria-label="Menu"
          color="grey"
          class="custom-border"
          @click="authStore.drawer = !authStore.drawer"
        />

        <q-toolbar-title v-if="!$q.screen.xs" class="q-ml-sm">
          <div
            class="row justify-center justify-between text-h6"
            :class="[!$q.dark.isActive ? 'text-black' : '']"
          >
            <div>
              <span class="text-weight-regular">Bienvenido: </span>
              <span class="text-weight-light">{{ authStore.user?.email }}</span>
            </div>
            <div class="row items-center">
              <span class="text-weight-regular">Rol: </span>
              <span class="text-weight-light q-ml-xs">{{ rol }}</span>
            </div>
          </div>
        </q-toolbar-title>

        <div class="q-mx-none row items-center">
          <q-btn
            class="text-grey-6"
            :class="{ 'q-px-sm': !$q.screen.xs }"
            flat
            round
            @click="alternarModo"
            :icon="$q.dark.isActive ? 'light_mode' : 'dark_mode'"
          />

          <q-btn flat round class="q-ml-sm" aria-label="Cuenta">
            <q-avatar size="34px" color="primary" text-color="white" class="text-weight-bold">
              {{ inicial }}
            </q-avatar>
            <q-menu>
              <q-list style="min-width: 200px">
                <q-item clickable v-close-popup :to="{ name: 'perfil' }">
                  <q-item-section>Mi Perfil</q-item-section>
                </q-item>
                <q-separator />
                <q-item clickable v-close-popup @click="cerrarSesion">
                  <q-item-section>Cerrar Sesión</q-item-section>
                </q-item>
              </q-list>
            </q-menu>
          </q-btn>
        </div>
      </q-toolbar>
    </q-header>

    <q-drawer
      v-model="authStore.drawer"
      show-if-above
      :width="290"
      :mini-width="100"
      :mini="!authStore.drawer || miniState"
      @click.capture="drawerClick"
      :class="$q.dark.isActive ? '' : 'drawer_cls'"
      style="overflow-y: hidden"
    >
      <div style="height: calc(100% - 90px); padding: 10px">
        <q-toolbar
          @click="$router.push('/')"
          class="cursor-pointer justify-center column"
          style="margin-top: 12px"
        >
          <q-icon name="cloud_queue" color="primary" size="56px" />
          <div v-if="!miniState" class="text-h6 text-weight-bold q-mt-xs">ISPMAX Storage</div>
        </q-toolbar>

        <SideBarMenu />
      </div>

      <div class="absolute" style="top: 30px; right: -17px">
        <q-btn
          dense
          round
          style="background-color: #21ad23; color: white; border: 6px solid #f2f2f7"
          unelevated
          @click="miniState = !miniState"
        >
          <q-icon :name="miniState ? 'chevron_right' : 'chevron_left'" />
        </q-btn>
      </div>
    </q-drawer>

    <q-page-container>
      <q-page class="row no-wrap" :style-fn="pageStyleFn">
        <div class="col">
          <div class="full-height">
            <q-scroll-area
              class="col q-pr-sm q-scrollarea--only-vertical full-height"
              visible
            >
              <router-view />
            </q-scroll-area>
          </div>
        </div>
      </q-page>
    </q-page-container>
  </q-layout>
</template>

<script setup>
import { useQuasar } from "quasar";
import useHelpers from "src/composables/useHelpers";
import SideBarMenu from "./SideBarMenu.vue";

const $q = useQuasar();
const { authStore, cerrarSesion } = useHelpers();

const miniState = ref(false);
const rol = computed(() => (authStore.esAdmin ? 'Administrador' : 'ISP'));
const inicial = computed(() => (authStore.user?.email ?? '?')[0].toUpperCase());

const pageStyleFn = (offset, height) => {
  const disponible = typeof height === 'number' && height > 0
    ? `${height - offset}px`
    : `calc(100vh - ${offset}px)`;
  return { height: disponible };
};

const alternarModo = () => {
  $q.dark.toggle();
  authStore.setModeDark($q.dark.isActive);
};

onMounted(() => {
  $q.dark.set(authStore.modeDark);
});

// En mini, un clic sobre el menú lo expande (igual que frontend-isp).
const drawerClick = (e) => {
  if (miniState.value) {
    miniState.value = false;
    e.stopPropagation();
  }
};
</script>

<style>
  body.body--dark {
    background: #2d2d3d;
  }

.app-layout {
  height: 100vh;
  height: 100dvh;
  overflow: hidden;
}

/* ── Sidebar: estado ACTIVO ── */
.tab-active {
  background-color: rgba(84, 159, 176, 0.14) !important;
  color: #1f6f7d !important;
  font-weight: 600;
  position: relative;
  border-radius: 8px;
}
.tab-active::before {
  content: "";
  position: absolute;
  left: 0;
  top: 7px;
  bottom: 7px;
  width: 3px;
  border-radius: 0 4px 4px 0;
  background-color: #2a9db3;
}
body.body--dark .tab-active {
  background-color: rgba(84, 159, 176, 0.20) !important;
  color: #8fd6e3 !important;
}

.navigation-item,
.animated-border {
  min-height: 44px;
  position: relative;
  overflow: hidden;
  border-radius: 8px;
  transition: background-color 0.18s ease;
}
.navigation-item:hover,
.animated-border:hover {
  background-color: rgba(84, 159, 176, 0.08);
}
body.body--dark .navigation-item:hover,
body.body--dark .animated-border:hover {
  background-color: rgba(84, 159, 176, 0.12);
}

.shadow_custom {
  box-shadow: 0 2px 6px 0 rgb(67 89 113 / 12%) !important;
}

.q-scrollarea--only-vertical .q-scrollarea__content {
  width: 100%;
}

.q-scrollarea__content {
  padding-bottom: 50px;
}
.drawer_cls {
  background-color: #fff !important;
  color: #697a8d !important;
  background-size: cover;
  background-repeat: no-repeat;
}

.div-show-empresa-name {
  width: 100%;
}

.q-field__bottom {
  padding-top: 0px !important;
  padding-bottom: 0 !important;
  min-height: 0 !important;
}
</style>

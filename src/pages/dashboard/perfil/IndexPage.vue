<script setup>
  import useHelpers from "src/composables/useHelpers";
  import FormPassword from "./components/FormPassword.vue";

  const { authStore } = useHelpers();
</script>

<template>
  <div class="q-ma-lg q-pt-xs">
    <div class="row q-col-gutter-lg">
      <div class="col-12 col-md-5">
        <q-card flat class="shadow_custom">
          <q-card-section>
            <div class="text-grey-7 text-h6">Mi cuenta</div>
          </q-card-section>
          <q-list>
            <q-item>
              <q-item-section>
                <q-item-label caption>Correo</q-item-label>
                <q-item-label>{{ authStore.user?.email }}</q-item-label>
              </q-item-section>
            </q-item>
            <q-item>
              <q-item-section>
                <q-item-label caption>Rol</q-item-label>
                <q-item-label>{{ authStore.esAdmin ? "Administrador" : "ISP" }}</q-item-label>
              </q-item-section>
            </q-item>
            <q-item v-if="!authStore.esAdmin">
              <q-item-section>
                <q-item-label caption>Bucket</q-item-label>
                <q-item-label>{{ authStore.user?.bucket }}</q-item-label>
              </q-item-section>
            </q-item>
          </q-list>
        </q-card>
      </div>

      <FormPassword />
    </div>
  </div>
</template>

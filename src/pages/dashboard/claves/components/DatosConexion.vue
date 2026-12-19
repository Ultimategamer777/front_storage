<script setup>
  import useHelpers from "src/composables/useHelpers";
  import { urlPublica } from "src/composables/useBuckets";
  import { useClaves } from "../composables/useClaves";

  const props = defineProps({ bucket: { type: String, default: "" } });

  const { authStore } = useHelpers();
  const { copiar } = useClaves();

  // datos de conexión (para el .env de los backends)
  const bucketEjemplo = computed(() => authStore.user?.bucket || props.bucket || "mi-bucket");
  const ejemplo = computed(() => `import { S3Client } from '@aws-sdk/client-s3';

const s3 = new S3Client({
  endpoint: '${urlPublica()}',
  region: 'auto',
  forcePathStyle: true,
  credentials: { accessKeyId: '<Access Key ID>', secretAccessKey: '<Secret Access Key>' },
});
// Bucket: ${bucketEjemplo.value}`);
</script>

<template>
  <div class="col-12">
    <q-card flat class="shadow_custom">
      <q-card-section>
        <div class="text-grey-7 text-h6">Cómo conectarse</div>
        <div class="text-grey-7 q-mt-xs">
          Compatible con cualquier cliente S3 (<code>@aws-sdk/client-s3</code>, rclone, aws-cli…).
          Endpoint: <b>{{ urlPublica() }}</b> · Región: <b>auto</b> · Estilo de ruta (path-style): <b>sí</b>.
        </div>
      </q-card-section>
      <q-card-section class="q-pt-none">
        <pre class="q-ma-none q-pa-md rounded-borders" :class="$q.dark.isActive ? 'bg-grey-10' : 'bg-grey-2'" style="overflow-x: auto">{{ ejemplo }}</pre>
        <q-btn flat color="primary" icon="content_copy" label="Copiar" class="q-mt-sm" @click="copiar(ejemplo, 'Código')" />
      </q-card-section>
    </q-card>
  </div>
</template>

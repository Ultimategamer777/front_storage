<script setup>
import { useAuthStorageStore } from 'stores/auth-storage';
import useHelpers from 'src/composables/useHelpers';

const router = useRouter();
const { api, mostrarNotify, mensajeError } = useHelpers();

const isPwd = ref(true);
const loading = ref(false);
const form = ref({ email: '', password: '' });

const reglaCorreo = [
  (v) => !!v || 'El correo es obligatorio',
  (v) => /^\S+@\S+\.\S+$/.test(v) || 'Ingresa un correo válido',
];
const reglaPassword = [(v) => !!v || 'La contraseña es obligatoria'];

const onSubmit = async () => {
  loading.value = true;
  try {
    const { data } = await api.post('/_admin/login', form.value);
    useAuthStorageStore().setSesion(data.token, data.user, data.expiresAt);
    await router.push({ name: 'dashboard' });
  } catch (error) {
    mostrarNotify('warning', mensajeError(error));
    loading.value = false;
  }
};
</script>

<template>
  <div class="shell">
    <section class="panel">
      <div class="panel-scroll">
        <div class="form-wrap">
          <div class="brand">
            <q-icon name="cloud_queue" size="64px" color="primary" />
            <div class="brand-name">ISPMAX Storage</div>
          </div>

          <div class="eyebrow">Almacenamiento de archivos</div>
          <h1>Bienvenido de nuevo</h1>
          <p class="sub">Ingresa tus credenciales para administrar tus archivos.</p>

          <q-form class="login-form" @submit="onSubmit">
            <label class="label" for="login-email">Correo electrónico</label>
            <q-input
              for="login-email"
              class="field"
              v-model.trim="form.email"
              type="email"
              outlined
              autocomplete="username"
              placeholder="nombre@empresa.com"
              :rules="reglaCorreo"
              lazy-rules
            >
              <template v-slot:prepend>
                <q-icon name="mail_outline" color="grey-6" />
              </template>
            </q-input>

            <label class="label" for="login-password">Contraseña</label>
            <q-input
              for="login-password"
              class="field"
              v-model="form.password"
              :type="isPwd ? 'password' : 'text'"
              outlined
              autocomplete="current-password"
              placeholder="••••••••"
              :rules="reglaPassword"
              lazy-rules
            >
              <template v-slot:prepend>
                <q-icon name="lock_outline" color="grey-6" />
              </template>
              <template v-slot:append>
                <q-icon
                  :name="isPwd ? 'visibility_off' : 'visibility'"
                  class="cursor-pointer"
                  color="grey-6"
                  @click="isPwd = !isPwd"
                />
              </template>
            </q-input>

            <button type="submit" class="btn" :disabled="loading">
              <template v-if="!loading">
                <span>Iniciar sesión</span>
                <q-icon name="arrow_forward" />
              </template>
              <template v-else>
                <span class="spinner"></span>
                <span>Ingresando…</span>
              </template>
            </button>
          </q-form>

          <p class="admin-hint">¿No recuerdas tus datos? Contacta a tu administrador.</p>

          <div class="foot">
            <span>Impulsado por <b>InigualitySoft</b></span>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.shell {
  --teal: #1bb6b6;
  --teal-dark: #0f8f8f;
  --orange: #ff7a2e;
  --orange-dark: #f25c0b;
  --yellow: #f7c331;
  --ink: #111a2b;
  --muted: #6b7587;
  --line: #e5e9f0;
  --bg: #f4f6fa;
  --danger: #d6293a;

  font-family: 'Plus Jakarta Sans', Roboto, sans-serif;
  color: var(--ink);

  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
  min-height: 100dvh;
  padding: 16px;
  background: var(--bg);
}

.panel {
  position: relative;
  width: 480px;
  max-width: 100%;
  max-height: calc(100dvh - 32px);
  display: flex;
  flex-direction: column;
  border-radius: 28px;
  background: #fff;
  overflow: hidden;
  box-shadow: 0 30px 60px -40px rgba(17, 26, 43, 0.35);
}

/* Trama de puntos sutil + barra de colores de la marca */
.panel::before {
  content: "";
  position: absolute;
  inset: 0;
  pointer-events: none;
  background-image: radial-gradient(#dfe5ee 1.1px, transparent 1.1px);
  background-size: 22px 22px;
  -webkit-mask-image: radial-gradient(circle at 100% 0%, #000 0%, transparent 55%);
          mask-image: radial-gradient(circle at 100% 0%, #000 0%, transparent 55%);
}

.panel::after {
  content: "";
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 6px;
  pointer-events: none;
  background: linear-gradient(90deg, var(--teal) 0 34%, var(--orange) 34% 67%, var(--yellow) 67% 100%);
}

.panel-scroll {
  position: relative;
  z-index: 2;
  flex: 1;
  display: flex;
  overflow-y: auto;
  padding: 32px 32px 38px;
}

.form-wrap {
  width: 100%;
  max-width: 360px;
  margin: auto;
  animation: rise 0.7s cubic-bezier(0.2, 0.8, 0.2, 1) both;
}

@keyframes rise {
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: none; }
}

.brand {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  margin-bottom: 24px;
}

.brand-name {
  font-size: 20px;
  font-weight: 800;
  letter-spacing: -0.02em;
}

.eyebrow {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 12px;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--teal-dark);
}

.eyebrow::before {
  content: "";
  width: 22px;
  height: 3px;
  border-radius: 3px;
  background: var(--orange);
}

h1 {
  margin: 0 0 8px;
  font-size: 34px;
  line-height: 1.1;
  font-weight: 800;
  letter-spacing: -0.03em;
  color: var(--ink);
}

.sub {
  margin: 0 0 32px;
  font-size: 15px;
  line-height: 1.5;
  color: var(--muted);
}

.label {
  display: block;
  margin: 0 0 8px;
  font-size: 13px;
  font-weight: 600;
}

.field { margin-bottom: 14px; }

.field :deep(.q-field__control) {
  height: 54px;
  border-radius: 14px;
  background: #f7f9fc;
}

.field :deep(.q-field__control:before) { border-color: var(--line); }
.field:hover :deep(.q-field__control:before) { border-color: #c9d1de; }

.field.q-field--focused :deep(.q-field__control) {
  background: #fff;
  box-shadow: 0 0 0 4px rgba(27, 182, 182, 0.16);
}

.field.q-field--focused :deep(.q-field__control:after) {
  border-color: var(--teal);
  border-width: 1.5px;
}

.field.q-field--error :deep(.q-field__control:after) { border-color: var(--danger); }

.field :deep(.q-field__native) {
  font-weight: 500;
  color: var(--ink);
}

.field :deep(.q-field__native::placeholder) {
  color: #9aa3b2;
  opacity: 1;
}

.field :deep(.q-field__bottom) { padding-top: 6px; }

.btn {
  position: relative;
  width: 100%;
  height: 54px;
  margin-top: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  border: 0;
  border-radius: 14px;
  font-family: inherit;
  font-weight: 700;
  font-size: 15px;
  color: #fff;
  background: linear-gradient(135deg, var(--orange), var(--orange-dark));
  box-shadow: 0 14px 26px -12px rgba(242, 92, 11, 0.75);
  cursor: pointer;
  overflow: hidden;
  transition: transform 0.18s ease, box-shadow 0.25s ease;
}

.btn::after {
  content: "";
  position: absolute;
  top: 0;
  left: -120%;
  width: 60%;
  height: 100%;
  background: linear-gradient(120deg, transparent, rgba(255, 255, 255, 0.45), transparent);
  transform: skewX(-20deg);
}

.btn:hover:not(:disabled) { transform: translateY(-2px); box-shadow: 0 20px 32px -12px rgba(242, 92, 11, 0.8); }
.btn:hover:not(:disabled)::after { animation: sheen 0.9s ease; }
.btn:hover:not(:disabled) .q-icon { transform: translateX(4px); }
.btn .q-icon { font-size: 20px; transition: transform 0.2s ease; }
.btn:active:not(:disabled) { transform: translateY(0) scale(0.99); }
.btn:disabled { opacity: 0.8; cursor: default; }

@keyframes sheen { to { left: 130%; } }

.spinner {
  width: 18px;
  height: 18px;
  border-radius: 50%;
  border: 2px solid rgba(255, 255, 255, 0.4);
  border-top-color: #fff;
  animation: spin 0.7s linear infinite;
}

@keyframes spin { to { transform: rotate(360deg); } }

.admin-hint {
  margin: 20px 0 0;
  text-align: center;
  font-size: 13px;
  color: var(--muted);
}

.foot {
  margin-top: 24px;
  padding-top: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-top: 1px solid var(--line);
  font-size: 12px;
  color: var(--muted);
}

.foot b { color: var(--ink); font-weight: 700; }

@media (max-width: 599px) {
  .panel-scroll { padding: 28px 22px 34px; }
  h1 { font-size: 28px; }
}

@media (prefers-reduced-motion: reduce) {
  .form-wrap, .btn, .btn::after { animation: none; transition: none; }
}
</style>

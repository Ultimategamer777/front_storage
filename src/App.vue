<template>
  <router-view />
</template>

<script setup lang="ts">
  import { claveSesion } from 'boot/axios';

  // Cierra la sesión al cumplirse su plazo, aunque no se esté usando el panel.
  // Se lee de localStorage por si otra pestaña inició una sesión nueva.
  const revisarSesion = () => {
    const sesion = JSON.parse(localStorage.getItem(claveSesion) || 'null');
    if (!sesion?.token || Date.now() < Date.parse(sesion.expira || '')) return;
    localStorage.removeItem(claveSesion);
    location.replace('/login');
  };

  revisarSesion();
  setInterval(revisarSesion, 15000);
  document.addEventListener('visibilitychange', revisarSesion);
</script>

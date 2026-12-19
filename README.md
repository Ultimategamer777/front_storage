# frontend-storage

Panel de `storage-isp` (buckets, archivos, claves S3 y usuarios). Misma estructura y stack que `frontend-isp`:
Quasar v2 + Vue 3 + Vite + TypeScript, Pinia persistido, vue-query.

```bash
cp .env.example .env
npm install
npm run dev      # http://localhost:8081  (/_admin se pasa a http://localhost:9000)
npm run build    # dist/spa
```

## Estructura
```
src/boot/axios.ts          instancia api (Bearer desde la sesión persistida; 401 => /login)
src/stores/auth-storage.ts sesión (token, usuario, modo oscuro)
src/router/                routes + auth-guard (meta.requiresAuth / meta.soloAdmin)
src/layouts/               MainLayout + SideBarMenu
src/composables/           useHelpers (notify, confirmar, cerrarSesion), useBuckets (vue-query)
src/pages/sesion/Login.vue
src/pages/dashboard/       panel · buckets · archivos · métricas · claves · usuarios (solo admin) · perfil
```

## Roles
- **admin**: todos los buckets, usuarios y claves.
- **isp**: solo su bucket (explorar/subir/borrar archivos, generar sus claves S3, cambiar su contraseña).

## Producción
Usa **dos dominios** (en uno solo, un bucket llamado `login` o `claves` chocaría con las rutas del panel):
- `storage.tudominio.com` → sirve `dist/spa` (`try_files ... /index.html`) y manda solo `/_admin/*` a `storage-isp`.
- `s3.tudominio.com` → todo hacia `storage-isp` (endpoint S3 de los backends y enlaces de buckets públicos).
  Pon esa dirección en `VITE_PUBLIC_URL` al compilar.

Conserva el header `Host` en ambos proxies y define `TRUST_PROXY=1` en `storage-isp`. El panel siempre pide
a su mismo origen.

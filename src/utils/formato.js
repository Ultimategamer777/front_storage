import dayjs from 'dayjs';

export const bytes = (n) => {
  if (!n) return '0 B';
  const u = ['B', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.min(Math.floor(Math.log(n) / Math.log(1024)), u.length - 1);
  return `${(n / 1024 ** i).toFixed(i ? 1 : 0)} ${u[i]}`;
};

export const fecha = (v, conHora = true) =>
  v ? dayjs(typeof v === 'number' ? v * 1000 : v).format(conHora ? 'DD/MM/YYYY HH:mm' : 'DD/MM/YYYY') : '';

// El servicio responde con texto plano en los errores (http.Error), no con JSON.
export const mensajeError = (e) => {
  const d = e?.response?.data;
  if (typeof d === 'string' && d.trim()) return d.trim();
  return d?.message ?? e?.message ?? 'Ocurrió un error';
};

// Cada segmento de la ruta se codifica por separado para conservar las "/" de las carpetas.
// la clave va entera codificada: si no, el navegador resuelve sus ".." y la petición acaba en otra ruta
export const rutaObjeto = (bucket, key) =>
  `/_admin/buckets/${encodeURIComponent(bucket)}/objects/${encodeURIComponent(key)}`;

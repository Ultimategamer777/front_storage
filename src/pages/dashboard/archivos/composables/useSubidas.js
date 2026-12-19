import useHelpers from "src/composables/useHelpers";
import { bytes, rutaObjeto } from "src/utils/formato";

// Subida de archivos y carpetas (botón o arrastrar y soltar)
export const useSubidas = ({ bucket, prefijo, actual, alTerminar }) => {
  const { api, mensajeError } = useHelpers();

  const arrastrando = ref(false);
  const subidas = ref([]); // { nombre, progreso, error, listo }

  // items = [{ file, ruta }]  ·  ruta relativa a la carpeta actual (incluye subcarpetas)
  const subir = async (items) => {
    if (!items.length || !bucket.value) return;
    let libre = actual.value?.quota ? actual.value.quota - actual.value.bytes : Infinity;
    for (const { file: f, ruta } of items) {
      subidas.value.push({ nombre: ruta, progreso: 0, error: "", listo: false });
      const s = subidas.value[subidas.value.length - 1];
      if (f.size > libre) { // el servicio corta la subida y el navegador solo ve "Network Error"
        s.error = `No cabe: pesa ${bytes(f.size)} y quedan ${bytes(Math.max(libre, 0))} de espacio en el bucket. Libera espacio o aumenta la cuota en Ajustes.`;
        continue;
      }
      libre -= f.size;
      try {
        await api.put(rutaObjeto(bucket.value, prefijo.value + ruta), f, {
          headers: { "Content-Type": f.type || "application/octet-stream" },
          onUploadProgress: (e) => (s.progreso = e.total ? e.loaded / e.total : 0),
        });
        s.listo = true;
      } catch (error) {
        libre += f.size;
        s.error = mensajeError(error);
      }
    }
    await alTerminar();
    setTimeout(() => (subidas.value = subidas.value.filter((s) => s.error)), 4000);
  };

  // Sirve para archivos sueltos y para "Subir carpeta" (webkitRelativePath trae la subcarpeta)
  const alElegir = (e) => {
    const input = e.target;
    subir([...(input.files ?? [])].map((f) => ({ file: f, ruta: f.webkitRelativePath || f.name })));
    input.value = "";
  };

  // Al soltar se recorren las carpetas completas
  const leerEntrada = async (e, base = "") => {
    if (e.isFile) {
      const file = await new Promise((ok, ko) => e.file(ok, ko));
      return [{ file, ruta: base + e.name }];
    }
    const lector = e.createReader();
    const out = [];
    for (;;) {
      const lote = await new Promise((ok, ko) => lector.readEntries(ok, ko));
      if (!lote.length) return out;
      for (const h of lote) out.push(...(await leerEntrada(h, `${base}${e.name}/`)));
    }
  };

  const alSoltar = async (e) => {
    arrastrando.value = false;
    const entradas = [...(e.dataTransfer?.items ?? [])].map((i) => i.webkitGetAsEntry?.()).filter(Boolean);
    if (!entradas.length) return subir([...(e.dataTransfer?.files ?? [])].map((f) => ({ file: f, ruta: f.name })));
    subir((await Promise.all(entradas.map((x) => leerEntrada(x)))).flat());
  };

  return { arrastrando, subidas, alElegir, alSoltar };
};

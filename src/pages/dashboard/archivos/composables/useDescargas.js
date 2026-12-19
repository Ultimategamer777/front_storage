import { copyToClipboard } from "quasar";
import useHelpers from "src/composables/useHelpers";
import { urlPublica } from "src/composables/useBuckets";
import { rutaObjeto } from "src/utils/formato";

// sin SVG ni otros XML: pueden llevar script
export const esVisible = (f) => /^(?!.*(svg|xml))(image\/|video\/|audio\/|application\/pdf)/i.test(f.contentType ?? "");

export const useDescargas = (bucket) => {
  const { api, mostrarNotify, mensajeError } = useHelpers();

  const descargarBlob = async (f) => {
    const { data } = await api.get(rutaObjeto(bucket.value, f.key), { responseType: "blob" });
    return data;
  };

  const descargar = async (f) => {
    try {
      const url = URL.createObjectURL(await descargarBlob(f));
      const a = document.createElement("a");
      a.href = url;
      a.download = f.nombre;
      a.click();
      URL.revokeObjectURL(url);
    } catch (error) {
      mostrarNotify("warning", mensajeError(error));
    }
  };

  const copiarEnlace = async (f) => {
    const url = `${urlPublica()}/${bucket.value}/${f.key.split("/").map(encodeURIComponent).join("/")}`;
    await copyToClipboard(url);
    mostrarNotify("positive", "Enlace copiado");
  };

  return { descargarBlob, descargar, copiarEnlace };
};

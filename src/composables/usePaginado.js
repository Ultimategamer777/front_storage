import { keepPreviousData, useQuery } from "@tanstack/vue-query";
import { api } from "boot/axios";

// Tabla paginada en el servidor. `filtros` son parámetros extra (ref/computed de un objeto).
// En la q-table: v-model:pagination="pagination" y @request="onRequest".
export const usePaginado = (clave, url, filtros = ref({})) => {
  const filter = ref("");
  const pagination = ref({ page: 1, rowsPerPage: 10, rowsNumber: 0 });

  const params = computed(() => ({
    ...filtros.value,
    filter: filter.value || "",
    page: pagination.value.page,
    limit: pagination.value.rowsPerPage,
  }));

  const { data, isFetching } = useQuery({
    queryKey: [clave, "pagina", params],
    queryFn: async () => (await api.get(url, { params: params.value })).data,
    placeholderData: keepPreviousData,
  });

  // Al cambiar búsqueda o filtros se vuelve a la primera página
  watch([filter, filtros], () => { pagination.value.page = 1; });

  watch(data, (d) => {
    if (!d) return;
    const total = d.meta.totalItems;
    pagination.value.rowsNumber = total;
    // si se borró lo último de la página, retrocede
    const paginas = Math.ceil(total / (pagination.value.rowsPerPage || total || 1)) || 1;
    if (pagination.value.page > paginas) pagination.value.page = paginas;
  }, { immediate: true });

  const onRequest = ({ pagination: p }) => {
    pagination.value.page = p.page;
    pagination.value.rowsPerPage = p.rowsPerPage;
  };

  return { rows: computed(() => data.value?.items ?? []), loading: isFetching, filter, pagination, onRequest };
};

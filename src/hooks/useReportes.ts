import { useQuery } from '@tanstack/react-query';
import { reportesApi } from '../api/pedidos';

interface UseReportesParams {
  periodo?: 'semana' | 'mes' | 'año';
  fecha_inicio?: string;
  fecha_fin?: string;
  enabled?: boolean;
}

export const useReportes = (params?: UseReportesParams) => {
  const { periodo, fecha_inicio, fecha_fin, enabled = true } = params || {};

  const {
    data,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ['reportes', periodo, fecha_inicio, fecha_fin],
    queryFn: () => reportesApi.obtenerReportes({ periodo, fecha_inicio, fecha_fin }),
    enabled,
  });

  return {
    reportes: data?.data,
    isLoading,
    error,
    refetch,
  };
};


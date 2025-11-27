import { useQuery } from '@tanstack/react-query';
import { bultosApi } from '../api/pedidos';

interface UseBultosPorPeriodoParams {
  periodo?: 'hoy' | 'semana' | 'mes' | 'año';
  fecha_inicio?: string;
  fecha_fin?: string;
  solo_hoy?: boolean;
  enabled?: boolean;
}

export const useBultosPorPeriodo = (params?: UseBultosPorPeriodoParams) => {
  const { periodo, fecha_inicio, fecha_fin, solo_hoy, enabled = true } = params || {};

  const {
    data,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ['bultos-periodo', periodo, fecha_inicio, fecha_fin, solo_hoy],
    queryFn: () => bultosApi.obtenerPorPeriodo({ periodo, fecha_inicio, fecha_fin, solo_hoy }),
    enabled,
  });

  return {
    bultos: data?.data || [],
    periodo: data?.periodo,
    isLoading,
    error,
    refetch,
  };
};


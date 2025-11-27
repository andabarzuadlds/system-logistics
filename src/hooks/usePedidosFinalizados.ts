import { useQuery } from '@tanstack/react-query';
import { pedidosApi } from '../api/pedidos';
import { useAppSettings } from './useAppSettings';

interface UsePedidosFinalizadosParams {
  fecha?: string; // YYYY-MM-DD
  soloHoy?: boolean;
  limit?: number;
  enabled?: boolean;
}

export const usePedidosFinalizados = (params?: UsePedidosFinalizadosParams) => {
  const { settings } = useAppSettings();
  const { fecha, soloHoy, limit, enabled = true } = params || {};

  const {
    data,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ['pedidos-finalizados', fecha, soloHoy, limit || settings.resultsPerPage],
    queryFn: () => pedidosApi.obtenerFinalizados({ 
      fecha, 
      solo_hoy: soloHoy, 
      limit: limit || settings.resultsPerPage 
    }),
    enabled,
    refetchInterval: settings.autoRefresh ? settings.refreshInterval * 1000 : false,
  });

  return {
    pedidos: data?.data || [],
    estadisticas: data?.estadisticas,
    isLoading,
    error,
    refetch,
  };
};


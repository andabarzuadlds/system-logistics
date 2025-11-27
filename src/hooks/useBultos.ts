import { useQuery } from '@tanstack/react-query';
import { pedidosApi } from '../api/pedidos';

export const useBultos = (pedidoId: number | null, pedidosIds?: number[] | null) => {
  // Si hay múltiples pedidos agrupados, usar pedidosIds
  const idsToFetch = pedidosIds && pedidosIds.length > 0 ? pedidosIds : (pedidoId ? [pedidoId] : null);
  
  const {
    data: bultos = [],
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ['bultos', idsToFetch],
    queryFn: () => {
      if (idsToFetch && idsToFetch.length > 1) {
        // Múltiples pedidos: usar el nuevo endpoint
        return pedidosApi.obtenerBultosPorPedidos(idsToFetch);
      } else if (idsToFetch && idsToFetch.length === 1) {
        // Un solo pedido: usar el endpoint original
        return pedidosApi.obtenerBultos(idsToFetch[0]);
      }
      return Promise.resolve([]);
    },
    enabled: !!idsToFetch && idsToFetch.length > 0,
  });

  return {
    bultos,
    isLoading,
    error,
    refetch,
  };
};


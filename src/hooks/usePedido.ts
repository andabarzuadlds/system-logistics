import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { pedidosApi, CrearBultosRequest } from '../api/pedidos';
import { toast } from 'react-toastify';

export const usePedido = (pedidoId: number | null) => {
  const queryClient = useQueryClient();

  const {
    data: pedido,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ['pedido', pedidoId],
    queryFn: () => pedidosApi.buscarPorId(pedidoId!),
    enabled: !!pedidoId,
  });

  const finalizarMutation = useMutation({
    mutationFn: () => pedidosApi.finalizar(pedidoId!),
    onSuccess: async (data) => {
      // Invalidar todas las queries relacionadas
      queryClient.invalidateQueries({ queryKey: ['pedido', pedidoId] });
      queryClient.invalidateQueries({ queryKey: ['bultos', pedidoId] });
      queryClient.invalidateQueries({ queryKey: ['fotos', pedidoId] });
      
      // Si el backend retorna el pedido actualizado, actualizarlo en cache
      if (data?.pedido) {
        queryClient.setQueryData(['pedido', pedidoId], data.pedido);
      }
      
      toast.success('Pedido finalizado correctamente');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Error al finalizar entrega');
    },
  });

  return {
    pedido,
    isLoading,
    error,
    refetch,
    finalizarPedido: finalizarMutation.mutate,
    isFinalizing: finalizarMutation.isPending,
  };
};

export const useCrearBultos = (pedidoId: number) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CrearBultosRequest) =>
      pedidosApi.crearBultos(pedidoId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pedido', pedidoId] });
      queryClient.invalidateQueries({ queryKey: ['bultos', pedidoId] });
      toast.success('Bultos creados correctamente');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Error al crear bultos');
    },
  });
};


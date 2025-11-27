import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { fotosApi } from '../api/fotos';
import { toast } from 'react-toastify';

export const usePhotos = (pedidoId: number | null) => {
  const queryClient = useQueryClient();

  const {
    data: fotos = [],
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ['fotos', pedidoId],
    queryFn: () => fotosApi.obtener(pedidoId!),
    enabled: !!pedidoId,
  });

  const subirFotosMutation = useMutation({
    mutationFn: (fotos: File[]) => fotosApi.subir(pedidoId!, fotos),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['fotos', pedidoId] });
      queryClient.invalidateQueries({ queryKey: ['pedido', pedidoId] });
      toast.success('Fotos subidas correctamente');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Error al subir fotos');
    },
  });

  const eliminarFotoMutation = useMutation({
    mutationFn: (fotoId: number) => fotosApi.eliminar(pedidoId!, fotoId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['fotos', pedidoId] });
      queryClient.invalidateQueries({ queryKey: ['pedido', pedidoId] });
      toast.success('Foto eliminada correctamente');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Error al eliminar foto');
    },
  });

  return {
    fotos,
    isLoading,
    error,
    refetch,
    subirFotos: subirFotosMutation.mutate,
    isUploading: subirFotosMutation.isPending,
    eliminarFoto: eliminarFotoMutation.mutate,
    isDeleting: eliminarFotoMutation.isPending,
  };
};


import { useMutation, useQueryClient } from '@tanstack/react-query';
import { firmaApi } from '../api/firma';
import { toast } from 'react-toastify';

export const useFirma = (pedidoId: number) => {
  const queryClient = useQueryClient();

  const subirFirmaMutation = useMutation({
    mutationFn: (firmaBase64: string) => firmaApi.subir(pedidoId, firmaBase64),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pedido', pedidoId] });
      toast.success('Firma guardada correctamente');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Error al guardar firma');
    },
  });

  return {
    subirFirma: subirFirmaMutation.mutate,
    isUploading: subirFirmaMutation.isPending,
  };
};


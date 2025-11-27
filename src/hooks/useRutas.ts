import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  getRutas,
  getRuta,
  createRuta,
  updateRuta,
  deleteRuta,
  optimizarOrdenRuta,
  cambiarEstadoRuta,
  getVehiculos,
  getPersonas,
  getPersonasByRol,
  CreateRutaRequest,
} from '../api/rutas';
import { toast } from 'react-toastify';

// Hook para obtener todas las rutas
export const useRutas = (filters?: {
  estado?: string;
  patente_asignada?: number;
  chofer_id?: number;
  fecha_desde?: string;
  fecha_hasta?: string;
}) => {
  return useQuery({
    queryKey: ['rutas', filters],
    queryFn: () => getRutas(filters),
  });
};

// Hook para obtener una ruta por ID
export const useRuta = (rutaId: number | null) => {
  return useQuery({
    queryKey: ['ruta', rutaId],
    queryFn: () => getRuta(rutaId!),
    enabled: !!rutaId,
  });
};

// Hook para crear una ruta
export const useCreateRuta = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateRutaRequest) => createRuta(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['rutas'] });
      toast.success('Ruta creada correctamente');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Error al crear ruta');
    },
  });
};

// Hook para actualizar una ruta
export const useUpdateRuta = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: Partial<CreateRutaRequest> }) =>
      updateRuta(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['rutas'] });
      queryClient.invalidateQueries({ queryKey: ['ruta', variables.id] });
      toast.success('Ruta actualizada correctamente');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Error al actualizar ruta');
    },
  });
};

// Hook para eliminar una ruta
export const useDeleteRuta = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => deleteRuta(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['rutas'] });
      toast.success('Ruta eliminada correctamente');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Error al eliminar ruta');
    },
  });
};

// Hook para optimizar orden de ruta
export const useOptimizarRuta = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ rutaId, puntosOrdenados }: { rutaId: number; puntosOrdenados: number[] }) =>
      optimizarOrdenRuta(rutaId, puntosOrdenados),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['rutas'] });
      queryClient.invalidateQueries({ queryKey: ['ruta', variables.rutaId] });
      toast.success('Ruta optimizada correctamente');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Error al optimizar ruta');
    },
  });
};

// Hook para cambiar estado de ruta
export const useCambiarEstadoRuta = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      rutaId,
      estado,
    }: {
      rutaId: number;
      estado: 'Planificada' | 'En ruta' | 'Finalizada' | 'Cancelada';
    }) => cambiarEstadoRuta(rutaId, estado),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['rutas'] });
      queryClient.invalidateQueries({ queryKey: ['ruta', variables.rutaId] });
      toast.success('Estado actualizado correctamente');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Error al cambiar estado');
    },
  });
};

// Hook para obtener vehículos
export const useVehiculos = (filters?: { activo?: boolean; patente?: string }) => {
  return useQuery({
    queryKey: ['vehiculos', filters],
    queryFn: () => getVehiculos(filters),
  });
};

// Hook para obtener personas
export const usePersonas = (filters?: { rol?: 'chofer' | 'pioneta'; rut?: string; nombre?: string }) => {
  return useQuery({
    queryKey: ['personas', filters],
    queryFn: () => getPersonas(filters),
  });
};

// Hook para obtener personas por rol
export const usePersonasByRol = (rol: 'chofer' | 'pioneta') => {
  return useQuery({
    queryKey: ['personas', 'rol', rol],
    queryFn: () => getPersonasByRol(rol),
  });
};


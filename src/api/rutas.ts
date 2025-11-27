/**
 * API para gestión de rutas
 * Conecta con el backend Laravel
 */

import http from './http';

export interface Vehiculo {
  id: number;
  patente: string;
  descripcion?: string;
  capacidad_bultos: number;
  activo: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface Persona {
  id: number;
  nombre: string;
  rut: string;
  rol: 'chofer' | 'pioneta';
  created_at?: string;
  updated_at?: string;
}

export interface PuntoEntrega {
  id: number;
  ruta_id: number;
  pedido_id?: number;
  pedidos_ids?: number[]; // IDs de todos los pedidos agrupados en este punto
  orden: number;
  cliente_nombre: string;
  direccion: string;
  lat?: number;
  lng?: number;
  bultos: number;
  ventana_horaria_desde?: string;
  ventana_horaria_hasta?: string;
  estado: 'Pendiente' | 'En ruta' | 'Entregado' | 'Entregado parcial' | 'Cliente no recibió' | 'Rechazado' | 'Reprogramado';
  observaciones?: string;
  created_at?: string;
  updated_at?: string;
}

export interface Ruta {
  id: number;
  patente_asignada: number;
  chofer_id: number;
  pioneta_id?: number;
  fecha_hora_salida?: string;
  fecha_hora_llegada_estimada?: string;
  fecha_hora_llegada_real?: string;
  cantidad_bultos_total: number;
  estado: 'Planificada' | 'En ruta' | 'Finalizada' | 'Cancelada';
  observaciones?: string;
  vehiculo?: Vehiculo;
  chofer?: Persona;
  pioneta?: Persona;
  puntos_entrega?: PuntoEntrega[];
  created_at?: string;
  updated_at?: string;
}

export interface CreateRutaRequest {
  patente_asignada: number;
  chofer_id: number;
  pioneta_id?: number;
  fecha_hora_salida?: string;
  fecha_hora_llegada_estimada?: string;
  estado?: 'Planificada' | 'En ruta' | 'Finalizada' | 'Cancelada';
  observaciones?: string;
  puntos_entrega?: Array<{
    pedido_id?: number;
    cliente_nombre: string;
    direccion: string;
    lat?: number;
    lng?: number;
    bultos: number;
    ventana_horaria_desde?: string;
    ventana_horaria_hasta?: string;
    observaciones?: string;
  }>;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  errors?: Record<string, string[]>;
}

// ==================== VEHÍCULOS ====================

export const getVehiculos = async (filters?: {
  activo?: boolean;
  patente?: string;
}): Promise<Vehiculo[]> => {
  const response = await http.get<ApiResponse<Vehiculo[]>>('/api/vehiculos', {
    params: filters,
  });
  return response.data.data || [];
};

export const getVehiculo = async (id: number): Promise<Vehiculo> => {
  const response = await http.get<ApiResponse<Vehiculo>>(`/api/vehiculos/${id}`);
  if (!response.data.success || !response.data.data) {
    throw new Error(response.data.message || 'Vehículo no encontrado');
  }
  return response.data.data;
};

export const createVehiculo = async (data: Omit<Vehiculo, 'id' | 'created_at' | 'updated_at'>): Promise<Vehiculo> => {
  const response = await http.post<ApiResponse<Vehiculo>>('/api/vehiculos', data);
  if (!response.data.success || !response.data.data) {
    throw new Error(response.data.message || 'Error al crear vehículo');
  }
  return response.data.data;
};

export const updateVehiculo = async (id: number, data: Partial<Vehiculo>): Promise<Vehiculo> => {
  const response = await http.put<ApiResponse<Vehiculo>>(`/api/vehiculos/${id}`, data);
  if (!response.data.success || !response.data.data) {
    throw new Error(response.data.message || 'Error al actualizar vehículo');
  }
  return response.data.data;
};

export const deleteVehiculo = async (id: number): Promise<void> => {
  const response = await http.delete<ApiResponse<void>>(`/api/vehiculos/${id}`);
  if (!response.data.success) {
    throw new Error(response.data.message || 'Error al eliminar vehículo');
  }
};

// ==================== PERSONAS ====================

export const getPersonas = async (filters?: {
  rol?: 'chofer' | 'pioneta';
  rut?: string;
  nombre?: string;
}): Promise<Persona[]> => {
  const response = await http.get<ApiResponse<Persona[]>>('/api/personas', {
    params: filters,
  });
  return response.data.data || [];
};

export const getPersonasByRol = async (rol: 'chofer' | 'pioneta'): Promise<Persona[]> => {
  const response = await http.get<ApiResponse<Persona[]>>(`/api/personas/rol/${rol}`);
  return response.data.data || [];
};

export const getPersona = async (id: number): Promise<Persona> => {
  const response = await http.get<ApiResponse<Persona>>(`/api/personas/${id}`);
  if (!response.data.success || !response.data.data) {
    throw new Error(response.data.message || 'Persona no encontrada');
  }
  return response.data.data;
};

export const createPersona = async (data: Omit<Persona, 'id' | 'created_at' | 'updated_at'>): Promise<Persona> => {
  const response = await http.post<ApiResponse<Persona>>('/api/personas', data);
  if (!response.data.success || !response.data.data) {
    throw new Error(response.data.message || 'Error al crear persona');
  }
  return response.data.data;
};

export const updatePersona = async (id: number, data: Partial<Persona>): Promise<Persona> => {
  const response = await http.put<ApiResponse<Persona>>(`/api/personas/${id}`, data);
  if (!response.data.success || !response.data.data) {
    throw new Error(response.data.message || 'Error al actualizar persona');
  }
  return response.data.data;
};

export const deletePersona = async (id: number): Promise<void> => {
  const response = await http.delete<ApiResponse<void>>(`/api/personas/${id}`);
  if (!response.data.success) {
    throw new Error(response.data.message || 'Error al eliminar persona');
  }
};

// ==================== RUTAS ====================

export const getRutas = async (filters?: {
  estado?: string;
  patente_asignada?: number;
  chofer_id?: number;
  fecha_desde?: string;
  fecha_hasta?: string;
}): Promise<Ruta[]> => {
  const response = await http.get<ApiResponse<Ruta[]>>('/api/rutas', {
    params: filters,
  });
  return response.data.data || [];
};

export const getRuta = async (id: number): Promise<Ruta> => {
  const response = await http.get<ApiResponse<Ruta>>(`/api/rutas/${id}`);
  if (!response.data.success || !response.data.data) {
    throw new Error(response.data.message || 'Ruta no encontrada');
  }
  return response.data.data;
};

export const createRuta = async (data: CreateRutaRequest): Promise<Ruta> => {
  const response = await http.post<ApiResponse<Ruta>>('/api/rutas', data);
  if (!response.data.success || !response.data.data) {
    throw new Error(response.data.message || 'Error al crear ruta');
  }
  return response.data.data;
};

export const updateRuta = async (id: number, data: Partial<CreateRutaRequest>): Promise<Ruta> => {
  const response = await http.put<ApiResponse<Ruta>>(`/api/rutas/${id}`, data);
  if (!response.data.success || !response.data.data) {
    throw new Error(response.data.message || 'Error al actualizar ruta');
  }
  return response.data.data;
};

export const deleteRuta = async (id: number): Promise<void> => {
  const response = await http.delete<ApiResponse<void>>(`/api/rutas/${id}`);
  if (!response.data.success) {
    throw new Error(response.data.message || 'Error al eliminar ruta');
  }
};

export const optimizarOrdenRuta = async (rutaId: number, puntosOrdenados: number[]): Promise<Ruta> => {
  const response = await http.post<ApiResponse<Ruta>>(`/api/rutas/${rutaId}/optimizar-orden`, {
    puntos_ordenados: puntosOrdenados,
  });
  if (!response.data.success || !response.data.data) {
    throw new Error(response.data.message || 'Error al optimizar orden');
  }
  return response.data.data;
};

export const cambiarEstadoRuta = async (
  rutaId: number,
  estado: 'Planificada' | 'En ruta' | 'Finalizada' | 'Cancelada'
): Promise<Ruta> => {
  const response = await http.post<ApiResponse<Ruta>>(`/api/rutas/${rutaId}/cambiar-estado`, {
    estado,
  });
  if (!response.data.success || !response.data.data) {
    throw new Error(response.data.message || 'Error al cambiar estado');
  }
  return response.data.data;
};

// ==================== PUNTOS DE ENTREGA ====================

export const getPuntosEntrega = async (filters?: {
  ruta_id?: number;
  estado?: string;
}): Promise<PuntoEntrega[]> => {
  const response = await http.get<ApiResponse<PuntoEntrega[]>>('/api/puntos-entrega', {
    params: filters,
  });
  return response.data.data || [];
};

export const getPuntosEntregaByRuta = async (rutaId: number): Promise<PuntoEntrega[]> => {
  const response = await http.get<ApiResponse<PuntoEntrega[]>>(`/api/puntos-entrega/ruta/${rutaId}`);
  return response.data.data || [];
};

export const getPuntoEntrega = async (id: number): Promise<PuntoEntrega> => {
  const response = await http.get<ApiResponse<PuntoEntrega>>(`/api/puntos-entrega/${id}`);
  if (!response.data.success || !response.data.data) {
    throw new Error(response.data.message || 'Punto de entrega no encontrado');
  }
  return response.data.data;
};

export const createPuntoEntrega = async (
  data: Omit<PuntoEntrega, 'id' | 'created_at' | 'updated_at'>
): Promise<PuntoEntrega> => {
  const response = await http.post<ApiResponse<PuntoEntrega>>('/api/puntos-entrega', data);
  if (!response.data.success || !response.data.data) {
    throw new Error(response.data.message || 'Error al crear punto de entrega');
  }
  return response.data.data;
};

export const createMultiplePuntosEntrega = async (
  rutaId: number,
  puntos: Array<Omit<PuntoEntrega, 'id' | 'ruta_id' | 'created_at' | 'updated_at'>>
): Promise<PuntoEntrega[]> => {
  const response = await http.post<ApiResponse<PuntoEntrega[]>>('/api/puntos-entrega/multiple', {
    ruta_id: rutaId,
    puntos,
  });
  if (!response.data.success || !response.data.data) {
    throw new Error(response.data.message || 'Error al crear puntos de entrega');
  }
  return response.data.data;
};

export const updatePuntoEntrega = async (id: number, data: Partial<PuntoEntrega>): Promise<PuntoEntrega> => {
  const response = await http.put<ApiResponse<PuntoEntrega>>(`/api/puntos-entrega/${id}`, data);
  if (!response.data.success || !response.data.data) {
    throw new Error(response.data.message || 'Error al actualizar punto de entrega');
  }
  return response.data.data;
};

export const deletePuntoEntrega = async (id: number): Promise<void> => {
  const response = await http.delete<ApiResponse<void>>(`/api/puntos-entrega/${id}`);
  if (!response.data.success) {
    throw new Error(response.data.message || 'Error al eliminar punto de entrega');
  }
};

export const cambiarEstadoPuntoEntrega = async (
  id: number,
  estado: 'Pendiente' | 'En ruta' | 'Entregado' | 'Entregado parcial' | 'Cliente no recibió' | 'Rechazado' | 'Reprogramado'
): Promise<PuntoEntrega> => {
  const response = await http.post<ApiResponse<PuntoEntrega>>(`/api/puntos-entrega/${id}/cambiar-estado`, {
    estado,
  });
  if (!response.data.success || !response.data.data) {
    throw new Error(response.data.message || 'Error al cambiar estado');
  }
  return response.data.data;
};

// ==================== OBTENER PEDIDOS ====================

export interface PedidoInfo {
  pedido_id: number;
  pedidos_ids?: number[]; // IDs de todos los pedidos agrupados en este punto
  cliente_nombre: string;
  direccion: string;
  bultos: number;
  ciudad?: string;
  region?: string;
  telefono?: string;
  email?: string;
}

/**
 * Obtener información de pedidos por IDs
 */
export const obtenerPedidos = async (pedidoIds: string): Promise<PedidoInfo[]> => {
  const response = await http.post<ApiResponse<PedidoInfo[]>>('/api/rutas/obtener-pedidos', {
    pedido_ids: pedidoIds,
  });
  if (!response.data.success || !response.data.data) {
    throw new Error(response.data.message || 'Error al obtener pedidos');
  }
  return response.data.data;
};


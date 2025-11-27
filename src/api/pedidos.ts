import http from './http';

export interface Pedido {
  id: number;
  cliente: {
    nombre: string;
    email?: string;
    telefono?: string;
  };
  direccion: string;
  comuna?: string;
  region: string;
  codigo_postal?: string;
  telefono?: string;
  con_sustrato: boolean;
  estado: string;
  cantidad_bultos: number;
  bultos?: Bulto[];
  fotos?: Foto[];
  firma?: string;
  created_at: string;
  updated_at: string;
}

export interface Bulto {
  id: number;
  pedido_id: number;
  numero: number;
  codigo: string;
  estado: 'pendiente' | 'escaneado' | 'entregado';
  created_at: string;
  updated_at: string;
}

export interface BultoConInfo extends Bulto {
  codigo_unico: string;
  numero_bulto: number;
  total_bultos: number;
  numeracion: string;
  con_sustrato: boolean;
  cliente: {
    nombre: string;
  };
  ciudad: string;
  region: string;
  pedido_fecha: string;
}

export interface BultosPorPeriodoResponse {
  data: BultoConInfo[];
  periodo: {
    fecha_inicio: string;
    fecha_fin: string;
    tipo: string;
    total_bultos: number;
  };
}

export interface Foto {
  id: number;
  pedido_id: number;
  url: string;
  created_at: string;
}

export interface CrearBultosRequest {
  cantidad: number;
}

export interface CrearBultosResponse {
  bultos: Bulto[];
  message: string;
}

export interface FinalizarPedidoResponse {
  message: string;
  pedido: Pedido;
}

export interface PedidoFinalizado {
  id: number;
  estado: string;
  cliente: {
    nombre: string;
    email?: string;
  };
  direccion: string;
  ciudad?: string;
  region?: string;
  total: number;
  fecha_creacion: string;
  fecha_finalizacion: string;
  estadisticas: {
    bultos: number;
    fotos: number;
    tiene_firma: boolean;
  };
}

export interface EstadisticasPedidos {
  total_pedidos: number;
  total_bultos: number;
  total_fotos: number;
  total_con_firma: number;
  total_ingresos: number;
  pedidos_hoy?: number;
}

export interface PedidosFinalizadosResponse {
  data: PedidoFinalizado[];
  estadisticas: EstadisticasPedidos;
}

export const pedidosApi = {
  buscarPorId: async (id: number): Promise<Pedido> => {
    const response = await http.get<Pedido>(`/api/pedidos/${id}`);
    return response.data;
  },

  crearBultos: async (
    pedidoId: number,
    data: CrearBultosRequest
  ): Promise<CrearBultosResponse> => {
    const response = await http.post<CrearBultosResponse>(
      `/api/pedidos/${pedidoId}/bultos`,
      data
    );
    return response.data;
  },

  obtenerBultos: async (pedidoId: number): Promise<Bulto[]> => {
    const response = await http.get<Bulto[]>(`/api/pedidos/${pedidoId}/bultos`);
    return response.data;
  },

  obtenerBultosPorPedidos: async (pedidoIds: number[]): Promise<Bulto[]> => {
    const response = await http.post<Bulto[]>('/api/bultos/pedidos', {
      pedido_ids: pedidoIds,
    });
    return response.data;
  },

  finalizar: async (pedidoId: number): Promise<FinalizarPedidoResponse> => {
    const response = await http.post<FinalizarPedidoResponse>(
      `/api/pedidos/${pedidoId}/finalizar`
    );
    return response.data;
  },

  obtenerFinalizados: async (params?: {
    fecha?: string;
    solo_hoy?: boolean;
    limit?: number;
  }): Promise<PedidosFinalizadosResponse> => {
    const queryParams = new URLSearchParams();
    if (params?.fecha) queryParams.append('fecha', params.fecha);
    if (params?.solo_hoy) queryParams.append('solo_hoy', 'true');
    if (params?.limit) queryParams.append('limit', params.limit.toString());

    const url = `/api/pedidos/finalizados${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
    const response = await http.get<PedidosFinalizadosResponse>(url);
    return response.data;
  },
};

export const bultosApi = {
  obtenerPorPeriodo: async (params?: {
    periodo?: 'hoy' | 'semana' | 'mes' | 'año';
    fecha_inicio?: string;
    fecha_fin?: string;
    solo_hoy?: boolean;
  }): Promise<BultosPorPeriodoResponse> => {
    const queryParams = new URLSearchParams();
    if (params?.periodo) queryParams.append('periodo', params.periodo);
    if (params?.fecha_inicio) queryParams.append('fecha_inicio', params.fecha_inicio);
    if (params?.fecha_fin) queryParams.append('fecha_fin', params.fecha_fin);
    if (params?.solo_hoy) queryParams.append('solo_hoy', 'true');

    const url = `/api/bultos/periodo${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
    const response = await http.get<BultosPorPeriodoResponse>(url);
    return response.data;
  },

  generarEtiquetasLote: async (bultoIds: number[], formato: 'pdf' | 'zpl' = 'pdf'): Promise<Blob> => {
    const response = await http.post(
      '/api/bultos/etiquetas/lote',
      { bulto_ids: bultoIds, formato },
      { responseType: 'blob' }
    );
    return response.data;
  },

  descargarEtiqueta: async (bultoId: number, formato: 'pdf' | 'zpl' = 'pdf') => {
    const url = formato === 'pdf' 
      ? `/api/bultos/${bultoId}/etiqueta`
      : `/api/bultos/${bultoId}/etiqueta-zpl`;
    
    try {
      const response = await http.get(url, { responseType: 'blob' });
      const blob = response.data;
      const urlBlob = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = urlBlob;
      link.download = `etiqueta-bulto-${bultoId}.${formato === 'pdf' ? 'pdf' : 'zpl'}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(urlBlob);
    } catch (error) {
      console.error('Error al descargar etiqueta:', error);
      // Fallback: abrir en nueva ventana
      const fullUrl = `${http.defaults.baseURL}${url}`;
      window.open(fullUrl, '_blank');
    }
  },
};

export interface TendenciaDiaria {
  fecha: string;
  total_pedidos: number;
  total_ingresos: number;
}

export interface TopCliente {
  id_customer: number;
  nombre_cliente: string;
  total_pedidos: number;
  total_ingresos: number;
}

export interface TopRegion {
  region: string;
  total_pedidos: number;
  total_ingresos: number;
}

export interface Rendimiento {
  periodo_actual: {
    total_pedidos: number;
    total_ingresos: number;
  };
  periodo_anterior: {
    total_pedidos: number;
    total_ingresos: number;
  };
  variacion_pedidos: number;
  variacion_ingresos: number;
}

export interface ReportesResponse {
  data: {
    tendencias_diarias: TendenciaDiaria[];
    top_clientes: TopCliente[];
    top_regiones: TopRegion[];
    rendimiento: Rendimiento;
    periodo: {
      fecha_inicio: string;
      fecha_fin: string;
      tipo: string;
    };
  };
}

export const reportesApi = {
  obtenerReportes: async (params?: {
    periodo?: 'semana' | 'mes' | 'año';
    fecha_inicio?: string;
    fecha_fin?: string;
  }): Promise<ReportesResponse> => {
    const queryParams = new URLSearchParams();
    if (params?.periodo) queryParams.append('periodo', params.periodo);
    if (params?.fecha_inicio) queryParams.append('fecha_inicio', params.fecha_inicio);
    if (params?.fecha_fin) queryParams.append('fecha_fin', params.fecha_fin);

    const url = `/api/pedidos/reportes${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
    const response = await http.get<ReportesResponse>(url);
    return response.data;
  },
};


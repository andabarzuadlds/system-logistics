import http from './http';
import { Bulto } from './pedidos';

export interface EscanearCodigoRequest {
  codigo: string;
  pedido_id?: number; // Opcional, el backend puede determinarlo desde el código
}

export interface EscanearCodigoResponse {
  bulto: Bulto;
  message: string;
}

export const pdaApi = {
  escanearCodigo: async (
    data: EscanearCodigoRequest
  ): Promise<EscanearCodigoResponse> => {
    const response = await http.post<EscanearCodigoResponse>(
      '/api/pda/scan',
      data
    );
    return response.data;
  },
};


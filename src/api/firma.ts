import http from './http';

export interface SubirFirmaRequest {
  firma: string; // base64
}

export interface SubirFirmaResponse {
  message: string;
  firma_url: string;
}

export const firmaApi = {
  subir: async (
    pedidoId: number,
    firmaBase64: string
  ): Promise<SubirFirmaResponse> => {
    const response = await http.post<SubirFirmaResponse>(
      `/api/pedidos/${pedidoId}/firma`,
      { firma_base64: firmaBase64 }
    );
    return response.data;
  },
};


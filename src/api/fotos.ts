import http from './http';
import type { Foto } from './pedidos';

export type { Foto };

export interface SubirFotosResponse {
  fotos: Foto[];
  message: string;
}

export const fotosApi = {
  subir: async (
    pedidoId: number,
    fotos: File[]
  ): Promise<SubirFotosResponse> => {
    const formData = new FormData();
    
    // Agregar cada foto al FormData
    fotos.forEach((foto, index) => {
      // Asegurar que el nombre del campo sea 'fotos[]' para que Laravel lo reconozca como array
      // Usar el nombre original del archivo o generar uno por defecto
      const fileName = foto.name || `foto_${index + 1}.jpg`;
      formData.append('fotos[]', foto, fileName);
      
      // Log para debug en móvil
      console.log(`Agregando foto ${index + 1}:`, {
        name: fileName,
        size: foto.size,
        type: foto.type,
        sizeMB: (foto.size / (1024 * 1024)).toFixed(2) + ' MB',
        lastModified: new Date(foto.lastModified).toISOString(),
      });
    });

    try {
      console.log('Enviando FormData con', fotos.length, 'foto(s)');
      console.log('User Agent:', navigator.userAgent);
      const response = await http.post<SubirFotosResponse>(
        `/api/pedidos/${pedidoId}/fotos`,
        formData,
        {
          headers: {
            // NO establecer Content-Type manualmente - dejar que el navegador lo haga automáticamente
            // Esto es crucial para que el boundary se establezca correctamente
          },
          timeout: 60000, // 60 segundos de timeout para fotos grandes
        }
      );
      console.log('Respuesta del servidor:', response.data);
      return response.data;
    } catch (error: any) {
      console.error('Error al subir fotos:', {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status,
        statusText: error.response?.statusText,
      });
      throw error;
    }
  },

  obtener: async (pedidoId: number): Promise<Foto[]> => {
    const response = await http.get<Foto[]>(`/api/pedidos/${pedidoId}/fotos`);
    return response.data;
  },

  eliminar: async (pedidoId: number, fotoId: number): Promise<void> => {
    await http.delete(`/api/pedidos/${pedidoId}/fotos/${fotoId}`);
  },
};


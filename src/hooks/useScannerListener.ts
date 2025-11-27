import { useEffect, useCallback } from 'react';
import { pdaApi } from '../api/pda';
import { toast } from 'react-toastify';

interface UseScannerListenerOptions {
  pedidoId: number | null;
  onScanSuccess?: (codigo: string) => void;
  enabled?: boolean;
}

export const useScannerListener = ({
  pedidoId,
  onScanSuccess,
  enabled = true,
}: UseScannerListenerOptions) => {
  const handleScan = useCallback(
    async (codigo: string) => {
      if (!enabled) return;

      try {
        const requestData: { codigo: string; pedido_id?: number } = { codigo };
        if (pedidoId) {
          requestData.pedido_id = pedidoId;
        }
        const response = await pdaApi.escanearCodigo(requestData);
        toast.success(`Bulto ${response.bulto.numero} escaneado correctamente`);
        onScanSuccess?.(codigo);
      } catch (error: any) {
        toast.error(
          error.response?.data?.message || 'Error al escanear código'
        );
      }
    },
    [pedidoId, enabled, onScanSuccess]
  );

  useEffect(() => {
    if (!enabled) return;

    // Listener para mensajes desde WebView de Kotlin
    const handleMessage = (event: MessageEvent) => {
      // El WebView de Kotlin enviará el código escaneado como mensaje
      if (event.data && typeof event.data === 'string') {
        const codigo = event.data.trim();
        if (codigo) {
          handleScan(codigo);
        }
      }
    };

    window.addEventListener('message', handleMessage);

    // También escuchar eventos personalizados si el WebView los usa
    const handleCustomEvent = (event: CustomEvent) => {
      if (event.detail && typeof event.detail === 'string') {
        const codigo = event.detail.trim();
        if (codigo) {
          handleScan(codigo);
        }
      }
    };

    window.addEventListener('scanner-code', handleCustomEvent as EventListener);

    return () => {
      window.removeEventListener('message', handleMessage);
      window.removeEventListener(
        'scanner-code',
        handleCustomEvent as EventListener
      );
    };
  }, [enabled, handleScan]);

  return {
    escanearCodigo: handleScan,
  };
};


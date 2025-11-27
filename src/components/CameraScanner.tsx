import { useEffect, useRef, useState, useCallback } from 'react';
import { BrowserMultiFormatReader } from '@zxing/library';
import { Box, Button, Dialog, DialogTitle, DialogContent, DialogActions, IconButton, Typography, Alert } from '@mui/material';
import { Close, QrCodeScanner } from '@mui/icons-material';

interface CameraScannerProps {
  open: boolean;
  onClose: () => void;
  onScanSuccess: (code: string) => void;
  onScanError?: (error: string) => void;
}

export const CameraScanner: React.FC<CameraScannerProps> = ({
  open,
  onClose,
  onScanSuccess,
  onScanError,
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const codeReaderRef = useRef<BrowserMultiFormatReader | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const scanningIntervalRef = useRef<number | null>(null);
  const isScanningRef = useRef<boolean>(false); // Flag para evitar múltiples ejecuciones
  const consoleRestoreTimeoutRef = useRef<number | null>(null);

  const stopScanning = useCallback(() => {
    // Si ya se detuvo, no hacer nada
    if (!isScanningRef.current) {
      return;
    }

    // Marcar que ya no se está escaneando
    isScanningRef.current = false;

    // Limpiar timeout de escaneo
    if (scanningIntervalRef.current) {
      clearTimeout(scanningIntervalRef.current);
      scanningIntervalRef.current = null;
    }

    // Limpiar timeout de restauración de console
    if (consoleRestoreTimeoutRef.current) {
      clearTimeout(consoleRestoreTimeoutRef.current);
      consoleRestoreTimeoutRef.current = null;
    }

    // Detener stream de video
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => {
        try {
          track.stop();
        } catch (e) {
          // Ignorar errores
        }
      });
      streamRef.current = null;
    }

    // Limpiar code reader - esto detiene el escaneo
    if (codeReaderRef.current) {
      try {
        codeReaderRef.current.reset();
      } catch (e) {
        // Ignorar errores al resetear
      }
      codeReaderRef.current = null;
    }

    // Limpiar video element
    if (videoRef.current) {
      try {
        videoRef.current.pause();
        videoRef.current.srcObject = null;
      } catch (e) {
        // Ignorar errores
      }
    }

    setIsScanning(false);
  }, []);

  const startScanning = useCallback(async () => {
    // Evitar múltiples ejecuciones
    if (isScanningRef.current) {
      return;
    }

    isScanningRef.current = true;

    try {
      // Verificar permisos de cámara
      try {
        const testStream = await navigator.mediaDevices.getUserMedia({ 
          video: { facingMode: 'environment' } // Cámara trasera en móviles
        });
        testStream.getTracks().forEach(track => track.stop()); // Detener inmediatamente para verificar permisos
        setHasPermission(true);
      } catch (permError) {
        setHasPermission(false);
        setError('Se necesitan permisos de cámara para escanear códigos');
        isScanningRef.current = false;
        return;
      }

      // Verificar que el video element existe
      if (!videoRef.current) {
        throw new Error('Elemento de video no encontrado');
      }

      // Si ya hay un code reader activo, limpiarlo primero
      if (codeReaderRef.current) {
        try {
          codeReaderRef.current.reset();
        } catch (e) {
          // Ignorar errores
        }
      }

      // Crear code reader
      const codeReader = new BrowserMultiFormatReader();
      codeReaderRef.current = codeReader;

      // Obtener lista de dispositivos de video para encontrar la cámara trasera
      const devices = await codeReader.listVideoInputDevices();
      
      setIsScanning(true);
      setError(null);
      
      // Buscar dispositivo con facingMode 'environment' (cámara trasera)
      let deviceId: string | null = null;
      
      // Intentar encontrar la cámara trasera por label
      for (const device of devices) {
        const label = device.label?.toLowerCase() || '';
        // Buscar indicadores de cámara trasera en el label
        if (label.includes('back') || 
            label.includes('rear') || 
            label.includes('environment') ||
            label.includes('trasera') ||
            label.includes('posterior')) {
          deviceId = device.deviceId;
          break;
        }
      }
      
      // Si no encontramos por label, intentar obtener constraints para cada dispositivo
      if (!deviceId && devices.length > 0) {
        // Intentar obtener la cámara trasera usando constraints
        try {
          const stream = await navigator.mediaDevices.getUserMedia({
            video: { facingMode: 'environment' }
          });
          // Obtener el deviceId del stream activo
          const videoTrack = stream.getVideoTracks()[0];
          if (videoTrack) {
            const settings = videoTrack.getSettings();
            deviceId = settings.deviceId || null;
            // Detener el stream de prueba
            stream.getTracks().forEach(track => track.stop());
          }
        } catch (e) {
          // Si falla, usar el último dispositivo (generalmente es la trasera)
          deviceId = devices[devices.length - 1].deviceId;
        }
      }
      
      // Si aún no tenemos deviceId, usar null (dejar que la librería elija con constraints)
      if (!deviceId) {
        deviceId = null; // La librería usará facingMode: 'environment' automáticamente
      }

      // Iniciar escaneo usando decodeFromVideoDevice
      // Esta función maneja el stream automáticamente y hace escaneo continuo
      if (codeReaderRef.current && videoRef.current) {
        try {
          // Suprimir errores y warnings inofensivos en la consola
          const originalConsoleError = console.error;
          const originalConsoleWarn = console.warn;
          
          // Interceptar console.error y console.warn para filtrar mensajes inofensivos
          console.error = (...args: any[]) => {
            const errorStr = args.join(' ');
            if (!errorStr.includes('NotFoundException') && 
                !errorStr.includes('No MultiFormat Readers') &&
                !errorStr.includes('not found')) {
              originalConsoleError.apply(console, args);
            }
          };
          
          console.warn = (...args: any[]) => {
            const warnStr = args.join(' ');
            // Filtrar warnings inofensivos
            const isHarmlessWarning = 
              warnStr.includes('NotFoundException') || 
              warnStr.includes('No MultiFormat Readers') ||
              warnStr.includes('not found') ||
              warnStr.includes('Trying to play video that is already playing') ||
              warnStr.includes('already playing');
            
            if (!isHarmlessWarning) {
              originalConsoleWarn.apply(console, args);
            }
          };
          
          // Usar decodeFromConstraints para asegurar que use la cámara trasera
          // Esto es más confiable que decodeFromVideoDevice cuando queremos una cámara específica
          const constraints: MediaStreamConstraints = {
            video: deviceId 
              ? { deviceId: { exact: deviceId } }
              : { facingMode: 'environment' } // Cámara trasera por defecto
          };
          
          // Usar decodeFromConstraints para escaneo continuo con constraints específicas
          codeReaderRef.current.decodeFromConstraints(
            constraints,
            videoRef.current,
            (result, error) => {
              // Verificar que aún se está escaneando (no se cerró el diálogo)
              if (!isScanningRef.current) {
                return;
              }

              if (result) {
                // Restaurar console original
                console.error = originalConsoleError;
                console.warn = originalConsoleWarn;
                
                // Limpiar timeout de restauración
                if (consoleRestoreTimeoutRef.current) {
                  clearTimeout(consoleRestoreTimeoutRef.current);
                  consoleRestoreTimeoutRef.current = null;
                }
                
                // Código escaneado exitosamente
                console.log('✓ Código escaneado:', result.getText());
                stopScanning();
                onScanSuccess(result.getText());
                setTimeout(() => {
                  onClose();
                }, 100);
                return;
              }
              
              // Ignorar completamente los errores de "código no encontrado"
              // Estos son normales cuando no hay código visible en el frame
              if (error) {
                const errorName = error.name || (error as any).constructor?.name || '';
                const errorMessage = error.message || '';
                
                // NotFoundException2, NotFoundException, y mensajes similares son normales
                const isNotFoundException = 
                  errorName.includes('NotFound') ||
                  errorMessage.includes('No MultiFormat Readers') ||
                  errorMessage.includes('not found') ||
                  errorMessage.includes('No QR') ||
                  errorMessage.includes('No code');
                
                // Solo mostrar errores reales (no relacionados con "no encontrado")
                if (!isNotFoundException) {
                  // Restaurar console original antes de mostrar error real
                  console.error = originalConsoleError;
                  console.warn = originalConsoleWarn;
                  console.error('Error real durante escaneo:', error);
                  setError('Error al escanear. Intenta nuevamente.');
                }
                // Si es NotFoundException, simplemente ignorarlo (es normal)
              }
            }
          );
          
          // Restaurar console después de un tiempo (por si acaso)
          consoleRestoreTimeoutRef.current = setTimeout(() => {
            console.error = originalConsoleError;
            console.warn = originalConsoleWarn;
          }, 1000) as any;
          
          // Guardar el stream que la librería creó
          if (videoRef.current.srcObject) {
            streamRef.current = videoRef.current.srcObject as MediaStream;
          }
        } catch (scanError: any) {
          console.error('Error al iniciar decodeFromVideoDevice:', scanError);
          setError('Error al iniciar el escaneo. Intenta nuevamente.');
          setIsScanning(false);
          isScanningRef.current = false;
        }
      }

    } catch (err: any) {
      console.error('Error al iniciar escáner:', err);
      setError(err.message || 'Error al iniciar la cámara');
      setIsScanning(false);
      isScanningRef.current = false;
      stopScanning();
      onScanError?.(err.message || 'Error al iniciar la cámara');
    }
  }, [onScanSuccess, onClose, onScanError, stopScanning]);

  useEffect(() => {
    if (open) {
      // Pequeño delay para que el diálogo se renderice completamente
      const timer = setTimeout(() => {
        if (open && !isScanningRef.current) {
          startScanning();
        }
      }, 300);
      return () => {
        clearTimeout(timer);
        stopScanning();
      };
    } else {
      stopScanning();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]); // Solo depender de 'open' para evitar ejecuciones múltiples

  // Limpieza al desmontar el componente
  useEffect(() => {
    return () => {
      stopScanning();
    };
  }, [stopScanning]);

  const handleClose = () => {
    stopScanning();
    onClose();
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth="sm"
      fullWidth
      PaperProps={{
        sx: {
          backgroundColor: '#000',
          color: '#fff',
        },
      }}
    >
      <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', pb: 1 }}>
        <Box display="flex" alignItems="center" gap={1}>
          <QrCodeScanner />
          <Typography variant="h6">Escanear Código</Typography>
        </Box>
        <IconButton onClick={handleClose} sx={{ color: '#fff' }}>
          <Close />
        </IconButton>
      </DialogTitle>
      <DialogContent sx={{ p: 0, position: 'relative' }}>
        {hasPermission === false && (
          <Alert severity="error" sx={{ m: 2 }}>
            {error || 'Se necesitan permisos de cámara para escanear códigos'}
          </Alert>
        )}
        {error && hasPermission !== false && (
          <Alert severity="error" sx={{ m: 2 }}>
            {error}
          </Alert>
        )}
        <Box
          sx={{
            width: '100%',
            minHeight: '300px',
            backgroundColor: '#000',
            position: 'relative',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            overflow: 'hidden',
          }}
        >
          <video
            ref={videoRef}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              display: 'block',
            }}
            playsInline
            muted
            autoPlay
          />
          {!isScanning && !error && (
            <Typography variant="body2" color="text.secondary">
              Iniciando cámara...
            </Typography>
          )}
        </Box>
        {isScanning && (
          <Box
            sx={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              border: '2px solid #4caf50',
              borderRadius: 2,
              width: '250px',
              height: '250px',
              pointerEvents: 'none',
              zIndex: 1,
            }}
          />
        )}
      </DialogContent>
      <DialogActions sx={{ p: 2, backgroundColor: '#000' }}>
        <Button onClick={handleClose} variant="contained" color="primary" fullWidth>
          Cerrar
        </Button>
      </DialogActions>
    </Dialog>
  );
};

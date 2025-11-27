import { useState, useEffect, useRef } from 'react';
import {
  Container,
  Typography,
  Box,
  Button,
  Paper,
  Alert,
  TextField,
  List,
  ListItem,
  ListItemText,
  IconButton,
} from '@mui/material';
import {
  ArrowBack,
  Delete,
  ContentPaste,
} from '@mui/icons-material';
import { useNavigate, useParams } from 'react-router-dom';
import { useScannerListener } from '../hooks/useScannerListener';
import { useBultos } from '../hooks/useBultos';
import { LoadingSpinner } from '../components/LoadingSpinner';

export const Escanear: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const pedidoId = id ? parseInt(id) : null;
  const [codigoManual, setCodigoManual] = useState('');
  const [codigosEscaneados, setCodigosEscaneados] = useState<string[]>([]);
  const { bultos, isLoading, refetch } = useBultos(pedidoId);
  const inputRef = useRef<HTMLInputElement>(null);
  const scanTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const { escanearCodigo } = useScannerListener({
    pedidoId,
    enabled: true,
    onScanSuccess: (codigo) => {
      setCodigosEscaneados((prev) => [...prev, codigo]);
      // Refrescar la lista de bultos para mostrar el estado actualizado
      refetch();
    },
  });

  const handleManualScan = () => {
    if (codigoManual.trim()) {
      escanearCodigo(codigoManual.trim());
      setCodigoManual('');
      // Enfocar el campo nuevamente para el siguiente escaneo
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  };

  const handlePaste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text.trim()) {
        setCodigoManual(text.trim());
        // Procesar automáticamente después de pegar
        setTimeout(() => {
          escanearCodigo(text.trim());
          setCodigoManual('');
        }, 100);
      }
    } catch (err) {
      console.error('Error al pegar:', err);
    }
  };

  // Capturar entrada del escáner (simula teclado)
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      // Si el usuario está escribiendo en el campo, no hacer nada
      if (document.activeElement === inputRef.current) {
        return;
      }

      // Si se presiona Enter y hay texto acumulado, procesar
      if (e.key === 'Enter' && codigoManual.trim()) {
        e.preventDefault();
        handleManualScan();
        return;
      }

      // Si es un carácter imprimible, agregarlo al código
      if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        setCodigoManual((prev) => prev + e.key);
        
        // Limpiar timeout anterior
        if (scanTimeoutRef.current) {
          clearTimeout(scanTimeoutRef.current);
        }

        // Si después de 100ms no hay más entrada, asumir que el escaneo terminó
        scanTimeoutRef.current = setTimeout(() => {
          if (codigoManual.trim()) {
            escanearCodigo(codigoManual.trim());
            setCodigoManual('');
          }
        }, 100);
      }
    };

    window.addEventListener('keydown', handleKeyPress);

    return () => {
      window.removeEventListener('keydown', handleKeyPress);
      if (scanTimeoutRef.current) {
        clearTimeout(scanTimeoutRef.current);
      }
    };
  }, [codigoManual, escanearCodigo]);

  // Modo pantalla completa para PDA y enfocar campo de texto
  useEffect(() => {
    document.documentElement.style.height = '100%';
    document.body.style.height = '100%';
    document.body.style.margin = '0';
    document.body.style.overflow = 'hidden';

    // Enfocar el campo de texto automáticamente
    setTimeout(() => {
      inputRef.current?.focus();
    }, 300);

    return () => {
      document.documentElement.style.height = '';
      document.body.style.height = '';
      document.body.style.margin = '';
      document.body.style.overflow = '';
    };
  }, []);

  if (isLoading) {
    return <LoadingSpinner fullScreen />;
  }

  return (
    <Container maxWidth="sm" sx={{ height: '100vh', display: 'flex', flexDirection: 'column', py: 2 }}>
      <Box display="flex" alignItems="center" mb={2}>
        <Button
          startIcon={<ArrowBack />}
          onClick={() => navigate('/')}
          sx={{ mr: 2 }}
          size="small"
        >
          Volver
        </Button>
        <Typography variant="h6" component="h1">
          Modo Escaneo PDA
        </Typography>
      </Box>

      <Paper sx={{ p: 2, mb: 2, flexGrow: 1, overflow: 'auto' }}>
        <Typography variant="body2" color="text.secondary" gutterBottom>
          Escanea códigos de bultos con el lector láser del PDA
        </Typography>

        <Box display="flex" gap={1} mb={2} flexDirection={{ xs: 'column', sm: 'row' }}>
          <TextField
            inputRef={inputRef}
            fullWidth
            size="small"
            label="Código escaneado"
            value={codigoManual}
            onChange={(e) => setCodigoManual(e.target.value)}
            onKeyPress={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleManualScan();
              }
            }}
            onPaste={(e) => {
              const pastedText = e.clipboardData.getData('text');
              if (pastedText.trim()) {
                e.preventDefault();
                setCodigoManual(pastedText.trim());
                setTimeout(() => {
                  escanearCodigo(pastedText.trim());
                  setCodigoManual('');
                }, 100);
              }
            }}
            placeholder="Escanea el QR con tu celular o pega el código aquí"
            autoFocus
            sx={{
              '& .MuiInputBase-input': {
                fontSize: '1.1rem',
                fontFamily: 'monospace',
              },
            }}
          />
          <Box display="flex" gap={1}>
            <Button
              variant="outlined"
              startIcon={<ContentPaste />}
              onClick={handlePaste}
              sx={{ minWidth: { xs: '100%', sm: 120 } }}
            >
              Pegar
            </Button>
            <Button
              variant="contained"
              onClick={handleManualScan}
              disabled={!codigoManual.trim()}
              sx={{ minWidth: { xs: '100%', sm: 120 } }}
            >
              Escanear
            </Button>
          </Box>
        </Box>

        {codigosEscaneados.length > 0 && (
          <Box mb={2}>
            <Typography variant="subtitle2" gutterBottom>
              Códigos Escaneados ({codigosEscaneados.length})
            </Typography>
            <List dense>
              {codigosEscaneados.map((codigo, index) => (
                <ListItem
                  key={index}
                  secondaryAction={
                    <IconButton
                      edge="end"
                      size="small"
                      onClick={() => {
                        setCodigosEscaneados((prev) =>
                          prev.filter((_, i) => i !== index)
                        );
                      }}
                    >
                      <Delete />
                    </IconButton>
                  }
                >
                  <ListItemText primary={codigo} />
                </ListItem>
              ))}
            </List>
          </Box>
        )}

        {bultos.length > 0 && (
          <Box>
            <Typography variant="subtitle2" gutterBottom>
              Bultos del Pedido
            </Typography>
            <List dense>
              {bultos.map((bulto) => (
                <ListItem key={bulto.id}>
                  <ListItemText
                    primary={`Bulto ${bulto.numero} - ${bulto.codigo}`}
                    secondary={`Estado: ${bulto.estado}`}
                  />
                </ListItem>
              ))}
            </List>
          </Box>
        )}
      </Paper>

      <Alert severity="info" sx={{ mt: 'auto' }}>
        <Typography variant="body2" component="div">
          <strong>Instrucciones para escanear con celular:</strong>
          <br />
          1. Toca el QR code del bulto para copiar el código
          <br />
          2. Pega el código en el campo de arriba o toca el botón "Pegar"
          <br />
          3. El código se procesará automáticamente
        </Typography>
      </Alert>
    </Container>
  );
};


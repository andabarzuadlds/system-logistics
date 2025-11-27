import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Container,
  Typography,
  Box,
  Button,
  Card,
  CardContent,
  Stepper,
  Step,
  StepLabel,
  StepContent,
  Chip,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  TextField,
  MenuItem,
  AppBar,
  Toolbar,
  LinearProgress,
  Alert,
  Divider,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  List,
  ListItem,
  ListItemText,
  ImageList,
  ImageListItem,
  CircularProgress,
  Backdrop,
} from '@mui/material';
import {
  ArrowBack,
  LocationOn,
  DirectionsCar,
  Person,
  AccessTime,
  Inventory,
  Map as MapIcon,
  NavigateNext,
  NavigateBefore,
  Edit,
  Close,
  QrCodeScanner,
  CameraAlt,
  ExpandMore,
  Delete,
  ContentPaste,
  Directions,
} from '@mui/icons-material';
import { useRuta } from '../hooks/useRutas';
import { cambiarEstadoPuntoEntrega } from '../api/rutas';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { MapaRuta } from '../components/MapaRuta';
import { toast } from 'react-toastify';
import { useScannerListener } from '../hooks/useScannerListener';
import { useBultos } from '../hooks/useBultos';
import { usePhotos } from '../hooks/usePhotos';
import { useFirma } from '../hooks/useFirma';
import { usePedido } from '../hooks/usePedido';
import { SignatureCanvas } from '../components/SignatureCanvas';
import { CameraScanner } from '../components/CameraScanner';
import {
  CheckCircle,
  Cancel,
  PhotoCamera,
  Edit as EditIcon,
  LocalShipping,
  Assignment,
} from '@mui/icons-material';

export const VistaRutaChofer: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const rutaId = id ? parseInt(id) : null;
  const { data: ruta, isLoading, refetch } = useRuta(rutaId);
  const [puntoActualIndex, setPuntoActualIndex] = useState(0);
  const [openEstadoDialog, setOpenEstadoDialog] = useState(false);
  const [puntoSeleccionado, setPuntoSeleccionado] = useState<number | null>(null);
  const [nuevoEstado, setNuevoEstado] = useState<string>('');
  const [mostrarMapa, setMostrarMapa] = useState(false);
  const [codigoManual, setCodigoManual] = useState('');
  const [codigosEscaneados, setCodigosEscaneados] = useState<string[]>([]);
  const [mostrarEscaneo, setMostrarEscaneo] = useState(false);
  const [mostrarFotos, setMostrarFotos] = useState(false);
  const [mostrarFirma, setMostrarFirma] = useState(false);
  const [mostrarChecklist, setMostrarChecklist] = useState(false);
  const [openFinalizarDialog, setOpenFinalizarDialog] = useState(false);
  const [mostrarCamara, setMostrarCamara] = useState(false);
  const [fotoAEliminar, setFotoAEliminar] = useState<number | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const fileInputRefCamara = useRef<HTMLInputElement>(null);

  // Calcular pedidoId y pedidosIds antes de los hooks (pero después de obtener ruta)
  const puntoActualTemp = ruta?.puntos_entrega?.[puntoActualIndex];
  const pedidoId = puntoActualTemp?.pedido_id || null;
  const pedidosIds = puntoActualTemp?.pedidos_ids || null;

  // Hooks - deben estar antes de cualquier early return
  const { bultos, isLoading: isLoadingBultos, refetch: refetchBultos } = useBultos(pedidoId, pedidosIds);
  const { fotos, isLoading: isLoadingFotos, subirFotos, isUploading: isUploadingFotos, eliminarFoto, isDeleting: isDeletingFoto } = usePhotos(pedidoId);
  const { subirFirma, isUploading: isUploadingFirma } = useFirma(pedidoId || 0);
  const { pedido, finalizarPedido, isFinalizing } = usePedido(pedidoId);

  const { escanearCodigo } = useScannerListener({
    pedidoId,
    enabled: mostrarEscaneo && !!pedidoId,
    onScanSuccess: (codigo) => {
      setCodigosEscaneados((prev) => [...prev, codigo]);
      refetchBultos();
    },
  });

  useEffect(() => {
    if (ruta?.puntos_entrega && ruta.puntos_entrega.length > 0) {
      // Encontrar el primer punto que no esté entregado
      const primerPendiente = ruta.puntos_entrega.findIndex(
        (p) => p.estado !== 'Entregado' && p.estado !== 'Entregado parcial'
      );
      if (primerPendiente !== -1) {
        setPuntoActualIndex(primerPendiente);
      }
    }
  }, [ruta]);

  const handleCambiarEstado = (puntoId: number, estadoActual: string) => {
    setPuntoSeleccionado(puntoId);
    setNuevoEstado(estadoActual);
    setOpenEstadoDialog(true);
  };

  const handleConfirmarEstado = async () => {
    if (!puntoSeleccionado || !nuevoEstado) return;

    try {
      await cambiarEstadoPuntoEntrega(puntoSeleccionado, nuevoEstado as any);
      toast.success('Estado actualizado');
      setOpenEstadoDialog(false);
      refetch();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Error al actualizar estado');
    }
  };

  const handleSiguientePunto = () => {
    if (ruta?.puntos_entrega && puntoActualIndex < ruta.puntos_entrega.length - 1) {
      setPuntoActualIndex(puntoActualIndex + 1);
    }
  };

  const handlePuntoAnterior = () => {
    if (puntoActualIndex > 0) {
      setPuntoActualIndex(puntoActualIndex - 1);
    }
  };

  const getEstadoColor = (estado: string) => {
    switch (estado) {
      case 'Entregado':
        return 'success';
      case 'Entregado parcial':
        return 'info';
      case 'En ruta':
        return 'primary';
      case 'Cliente no recibió':
      case 'Rechazado':
        return 'error';
      case 'Reprogramado':
        return 'warning';
      default:
        return 'default';
    }
  };

  const getEstadoIcon = (estado: string) => {
    switch (estado) {
      case 'Entregado':
        return <CheckCircle />;
      case 'En ruta':
        return <DirectionsCar />;
      default:
        return <LocationOn />;
    }
  };

  const formatTime = (timeString?: string) => {
    if (!timeString) return null;
    return timeString.substring(0, 5); // HH:mm
  };

  const calcularProgreso = () => {
    if (!ruta?.puntos_entrega || ruta.puntos_entrega.length === 0) return 0;
    const entregados = ruta.puntos_entrega.filter(
      (p) => p.estado === 'Entregado' || p.estado === 'Entregado parcial'
    ).length;
    return (entregados / ruta.puntos_entrega.length) * 100;
  };

  // Checklist de verificación
  const checklist = pedidoId ? [
    {
      label: 'Bultos escaneados',
      completed: bultos.length > 0 && bultos.every((b) => b.estado === 'escaneado' || b.estado === 'entregado'),
      icon: <LocalShipping />,
    },
    {
      label: 'Fotos subidas',
      completed: fotos.length > 0,
      icon: <PhotoCamera />,
    },
    {
      label: 'Firma registrada',
      completed: !!pedido?.firma,
      icon: <EditIcon />,
    },
  ] : [];

  const allChecklistCompleted = checklist.length > 0 && checklist.every((item) => item.completed);

  const handleSaveFirma = (signatureBase64: string) => {
    if (pedidoId) {
      subirFirma(signatureBase64);
    }
  };

  const handleFinalizarEntrega = () => {
    setOpenFinalizarDialog(true);
  };

  const handleConfirmFinalizar = () => {
    if (!pedidoId) {
      toast.error('No se puede finalizar: falta ID de pedido');
      return;
    }
    
    setOpenFinalizarDialog(false);
    finalizarPedido();
    
    // Cambiar estado del punto a "Entregado" después de un breve delay
    setTimeout(async () => {
      if (puntoActualTemp) {
        try {
          await cambiarEstadoPuntoEntrega(puntoActualTemp.id, 'Entregado');
          refetch();
        } catch (error) {
          console.error('Error al actualizar estado del punto:', error);
        }
      }
    }, 1500);
  };

  if (isLoading) {
    return <LoadingSpinner />;
  }

  if (!ruta) {
    return (
      <Container maxWidth="sm" sx={{ py: 2 }}>
        <Alert severity="error">Ruta no encontrada</Alert>
        <Button startIcon={<ArrowBack />} onClick={() => navigate('/gestion-rutas')} sx={{ mt: 2 }}>
          Volver
        </Button>
      </Container>
    );
  }

  const puntoActual = ruta.puntos_entrega?.[puntoActualIndex];
  const puntosTotales = ruta.puntos_entrega?.length || 0;
  const progreso = calcularProgreso();

  const handleManualScan = () => {
    if (codigoManual.trim()) {
      escanearCodigo(codigoManual.trim());
      setCodigoManual('');
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  };

  const handlePaste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text.trim()) {
        setCodigoManual(text.trim());
        setTimeout(() => {
          escanearCodigo(text.trim());
          setCodigoManual('');
        }, 100);
      }
    } catch (err) {
      console.error('Error al pegar:', err);
    }
  };

  const handleTomarFoto = () => {
    fileInputRefCamara.current?.click();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) {
      return;
    }

    if (!pedidoId) {
      toast.error('No se puede subir fotos: falta ID de pedido');
      e.target.value = ''; // Reset input
      return;
    }

    try {
      const fileArray = Array.from(files);
      
      // Validar archivos
      const maxSizeMB = 5;
      const maxSizeBytes = maxSizeMB * 1024 * 1024;
      
      const errores: string[] = [];
      
      // Detectar si es iOS Safari
      const isIOSSafari = /iPhone|iPad|iPod/i.test(navigator.userAgent) && /Safari/i.test(navigator.userAgent) && !/Chrome|CriOS|FxiOS/i.test(navigator.userAgent);
      
      for (const file of fileArray) {
        // Log detallado para debug en iOS
        console.log('Validando archivo:', {
          name: file.name,
          type: file.type,
          size: file.size,
          isIOSSafari,
        });
        
        // Validar que el archivo no esté vacío
        if (file.size === 0) {
          errores.push(`El archivo ${file.name || 'sin nombre'} está vacío`);
          continue;
        }
        
        // Validar tamaño
        if (file.size > maxSizeBytes) {
          errores.push(`El archivo ${file.name || 'sin nombre'} excede el tamaño máximo de ${maxSizeMB}MB`);
          continue;
        }
        
        // Validar tipo de archivo - más flexible para iOS Safari
        // iOS Safari puede enviar archivos desde la galería sin tipo MIME o con tipos especiales
        const tieneTipoValido = file.type && file.type.startsWith('image/');
        const tieneExtensionValida = /\.(jpg|jpeg|png|gif|webp|heic|heif)$/i.test(file.name || '');
        const esArchivoValido = tieneTipoValido || tieneExtensionValida || (isIOSSafari && !file.type);
        
        if (!esArchivoValido) {
          errores.push(`El archivo ${file.name || 'sin nombre'} no es una imagen válida`);
          continue;
        }
        
        // Si es iOS Safari y no tiene tipo MIME, intentar normalizarlo
        if (isIOSSafari && (!file.type || file.type === 'application/octet-stream')) {
          console.log('Archivo de iOS Safari sin tipo MIME, será procesado por el backend');
        }
      }

      // Si hay errores, mostrarlos y no continuar
      if (errores.length > 0) {
        errores.forEach(error => toast.error(error));
        e.target.value = ''; // Reset input
        return;
      }

      // Si todos los archivos son válidos, subirlos
      if (fileArray.length > 0) {
        console.log('Subiendo fotos:', fileArray.map(f => ({ 
          name: f.name, 
          size: f.size, 
          type: f.type,
          sizeMB: (f.size / (1024 * 1024)).toFixed(2) + ' MB'
        })));
        
        // Log adicional para debug en móvil
        console.log('User Agent:', navigator.userAgent);
        console.log('Es móvil:', /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent));
        
        try {
          subirFotos(fileArray);
        } catch (uploadError: any) {
          console.error('Error al llamar subirFotos:', uploadError);
          toast.error(uploadError.message || 'Error al iniciar la subida de fotos');
        }
      }
      
      e.target.value = ''; // Reset input
    } catch (error: any) {
      console.error('Error al procesar archivos:', error);
      console.error('Error completo:', {
        message: error.message,
        stack: error.stack,
        name: error.name,
      });
      toast.error(error.message || 'Error al procesar las fotos. Verifica que las imágenes sean válidas y no excedan 5MB.');
      e.target.value = ''; // Reset input
    }
  };

  return (
    <Box sx={{ pb: 10 }}>
      {/* AppBar fijo */}
      <AppBar position="sticky" sx={{ bgcolor: 'primary.main' }}>
        <Toolbar>
          <IconButton edge="start" color="inherit" onClick={() => navigate('/gestion-rutas')}>
            <ArrowBack />
          </IconButton>
          <Typography variant="h6" sx={{ flexGrow: 1 }}>
            Ruta #{ruta.id}
          </Typography>
          <IconButton color="inherit" onClick={() => setMostrarMapa(!mostrarMapa)}>
            <MapIcon />
          </IconButton>
        </Toolbar>
      </AppBar>

      <Container maxWidth="sm" sx={{ py: 2, px: 1 }}>
        {/* Información de la ruta */}
        <Card sx={{ mb: 2, bgcolor: 'primary.main', color: 'white' }}>
          <CardContent>
            <Box display="flex" alignItems="center" justifyContent="space-between" mb={1}>
              <Typography variant="h6" sx={{ fontWeight: 700 }}>
                {ruta.vehiculo?.patente || 'Sin vehículo'}
              </Typography>
              <Chip
                label={ruta.estado}
                size="small"
                sx={{ bgcolor: 'rgba(255,255,255,0.2)', color: 'white' }}
              />
            </Box>
            <Box display="flex" alignItems="center" gap={1} mb={1}>
              <Person fontSize="small" />
              <Typography variant="body2">
                {ruta.chofer?.nombre || 'Sin chofer'}
              </Typography>
            </Box>
            {ruta.pioneta && (
              <Box display="flex" alignItems="center" gap={1}>
                <Person fontSize="small" />
                <Typography variant="body2">Pioneta: {ruta.pioneta.nombre}</Typography>
              </Box>
            )}
          </CardContent>
        </Card>

        {/* Barra de progreso */}
        <Card sx={{ mb: 2 }}>
          <CardContent>
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
              <Typography variant="body2" color="text.secondary">
                Progreso de la ruta
              </Typography>
              <Typography variant="body2" sx={{ fontWeight: 600 }}>
                {Math.round(progreso)}%
              </Typography>
            </Box>
            <LinearProgress variant="determinate" value={progreso} sx={{ height: 8, borderRadius: 1 }} />
            <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, display: 'block' }}>
              {ruta.puntos_entrega?.filter((p) => p.estado === 'Entregado' || p.estado === 'Entregado parcial').length || 0} de {puntosTotales} puntos entregados
            </Typography>
          </CardContent>
        </Card>

        {/* Mapa (toggle) */}
        {mostrarMapa && (
          <Card sx={{ mb: 2 }}>
            <CardContent>
              <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
                <Typography variant="h6">Mapa de la Ruta</Typography>
                <IconButton size="small" onClick={() => setMostrarMapa(false)}>
                  <Close />
                </IconButton>
              </Box>
              <MapaRuta puntos={ruta.puntos_entrega || []} />
            </CardContent>
          </Card>
        )}

        {/* Punto actual destacado */}
        {puntoActual && (
          <Card sx={{ mb: 2, border: 2, borderColor: 'primary.main' }}>
            <CardContent>
              <Box display="flex" justifyContent="space-between" alignItems="start" mb={2}>
                <Box>
                  <Typography variant="caption" color="text.secondary">
                    Punto {puntoActual.orden} de {puntosTotales}
                  </Typography>
                  <Typography variant="h5" sx={{ fontWeight: 700, mt: 0.5 }}>
                    {puntoActual.cliente_nombre}
                  </Typography>
                  {puntoActual.pedidos_ids && puntoActual.pedidos_ids.length > 0 && (
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                      Pedidos: {puntoActual.pedidos_ids.map(id => `#${id}`).join(', ')}
                    </Typography>
                  )}
                  {!puntoActual.pedidos_ids && puntoActual.pedido_id && (
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                      Pedido: #{puntoActual.pedido_id}
                    </Typography>
                  )}
                </Box>
                <Chip
                  icon={getEstadoIcon(puntoActual.estado)}
                  label={puntoActual.estado}
                  color={getEstadoColor(puntoActual.estado) as any}
                  size="small"
                />
              </Box>

              <Divider sx={{ my: 2 }} />

              <Box mb={2}>
                <Box display="flex" alignItems="start" gap={1} mb={1}>
                  <LocationOn color="primary" />
                  <Box sx={{ flexGrow: 1 }}>
                    <Typography variant="body2" color="text.secondary">
                      Dirección
                    </Typography>
                    <Typography variant="body1" sx={{ fontWeight: 500 }}>
                      {puntoActual.direccion}
                    </Typography>
                  </Box>
                </Box>
                
                {/* Botón para abrir en Google Maps */}
                <Button
                  fullWidth
                  variant="outlined"
                  startIcon={<Directions />}
                  onClick={() => {
                    const direccion = encodeURIComponent(puntoActual.direccion);
                    // Si tiene coordenadas, usar navegación con destino específico
                    if (puntoActual.lat && puntoActual.lng) {
                      window.open(
                        `https://www.google.com/maps/dir/?api=1&destination=${puntoActual.lat},${puntoActual.lng}`,
                        '_blank'
                      );
                    } else {
                      // Si no tiene coordenadas, usar búsqueda por dirección
                      window.open(
                        `https://www.google.com/maps/search/?api=1&query=${direccion}`,
                        '_blank'
                      );
                    }
                  }}
                  sx={{ mt: 1 }}
                >
                  Abrir en Google Maps
                </Button>

                {puntoActual.ventana_horaria_desde && puntoActual.ventana_horaria_hasta && (
                  <Box display="flex" alignItems="center" gap={1} mb={1}>
                    <AccessTime fontSize="small" color="action" />
                    <Typography variant="body2">
                      {formatTime(puntoActual.ventana_horaria_desde)} - {formatTime(puntoActual.ventana_horaria_hasta)}
                    </Typography>
                  </Box>
                )}

                <Box display="flex" alignItems="center" gap={1}>
                  <Inventory fontSize="small" color="action" />
                  <Typography variant="body2">
                    {puntoActual.bultos} bultos
                  </Typography>
                </Box>
              </Box>

              <Button
                fullWidth
                variant="contained"
                size="large"
                onClick={() => handleCambiarEstado(puntoActual.id, puntoActual.estado)}
                sx={{ mb: 1 }}
              >
                Cambiar Estado
              </Button>

              {/* Sección de Escaneo y Fotos (solo si tiene pedido_id) */}
              {pedidoId && (
                <>
                  <Divider sx={{ my: 2 }} />
                  
                  {/* Escaneo de Bultos */}
                  <Accordion expanded={mostrarEscaneo} onChange={(_, expanded) => setMostrarEscaneo(expanded)}>
                    <AccordionSummary expandIcon={<ExpandMore />}>
                      <Box display="flex" alignItems="center" gap={1} width="100%">
                        <QrCodeScanner color="primary" />
                        <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                          Escanear Bultos
                        </Typography>
                        {bultos.length > 0 && (
                          <Chip
                            label={`${bultos.filter((b) => b.estado === 'escaneado').length}/${bultos.length}`}
                            size="small"
                            color="primary"
                            sx={{ ml: 'auto' }}
                          />
                        )}
                      </Box>
                    </AccordionSummary>
                    <AccordionDetails>
                      <Box>
                        <Button
                          fullWidth
                          variant="contained"
                          color="primary"
                          startIcon={<QrCodeScanner />}
                          onClick={() => setMostrarCamara(true)}
                          sx={{ mb: 2 }}
                          size="large"
                        >
                          Abrir Escáner de Cámara
                        </Button>
                        
                        <Box display="flex" gap={1} mb={2}>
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
                            placeholder="O ingresa el código manualmente"
                            autoFocus
                          />
                          <Button
                            variant="outlined"
                            startIcon={<ContentPaste />}
                            onClick={handlePaste}
                            sx={{ minWidth: 100 }}
                          >
                            Pegar
                          </Button>
                          <Button
                            variant="contained"
                            onClick={handleManualScan}
                            disabled={!codigoManual.trim()}
                            sx={{ minWidth: 100 }}
                          >
                            Escanear
                          </Button>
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

                        {isLoadingBultos ? (
                          <LinearProgress />
                        ) : bultos.length > 0 ? (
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
                                  {bulto.estado === 'escaneado' && (
                                    <CheckCircle color="success" fontSize="small" />
                                  )}
                                </ListItem>
                              ))}
                            </List>
                          </Box>
                        ) : (
                          <Alert severity="info">
                            No hay bultos registrados para este pedido
                          </Alert>
                        )}
                      </Box>
                    </AccordionDetails>
                  </Accordion>

                  {/* Fotos */}
                  <Accordion expanded={mostrarFotos} onChange={(_, expanded) => setMostrarFotos(expanded)} sx={{ mt: 1 }}>
                    <AccordionSummary expandIcon={<ExpandMore />}>
                      <Box display="flex" alignItems="center" gap={1} width="100%">
                        <CameraAlt color="primary" />
                        <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                          Fotos de Entrega
                        </Typography>
                        {fotos.length > 0 && (
                          <Chip
                            label={fotos.length}
                            size="small"
                            color="primary"
                            sx={{ ml: 'auto' }}
                          />
                        )}
                      </Box>
                    </AccordionSummary>
                    <AccordionDetails>
                      <Box>
                        {/* Input para tomar foto con cámara */}
                        <input
                          ref={fileInputRefCamara}
                          type="file"
                          accept="image/*"
                          capture="environment"
                          multiple
                          style={{ display: 'none' }}
                          onChange={handleFileChange}
                        />
                        
                        <Box mb={2}>
                          <Button
                            fullWidth
                            variant="outlined"
                            startIcon={<CameraAlt />}
                            onClick={handleTomarFoto}
                            disabled={isUploadingFotos}
                            size="large"
                          >
                            Tomar Foto
                          </Button>
                        </Box>

                        {/* Indicador de carga al subir fotos */}
                        {isUploadingFotos && (
                          <Box
                            sx={{
                              display: 'flex',
                              flexDirection: 'column',
                              alignItems: 'center',
                              justifyContent: 'center',
                              py: 4,
                              gap: 2,
                            }}
                          >
                            <CircularProgress size={48} />
                            <Typography variant="body1" color="text.secondary">
                              Subiendo fotos...
                            </Typography>
                          </Box>
                        )}

                        {/* Lista de fotos existentes */}
                        {!isUploadingFotos && (
                          <>
                            {isLoadingFotos ? (
                              <LinearProgress />
                            ) : fotos.length > 0 ? (
                              <ImageList cols={2} gap={8}>
                                {fotos.map((foto) => (
                                  <ImageListItem key={foto.id}>
                                    <Box
                                      sx={{
                                        position: 'relative',
                                        width: '100%',
                                        height: '100%',
                                        '&:hover .delete-button': {
                                          opacity: 1,
                                        },
                                      }}
                                    >
                                      <img
                                        src={foto.url}
                                        alt={`Foto ${foto.id}`}
                                        loading="lazy"
                                        style={{ 
                                          borderRadius: 8,
                                          width: '100%',
                                          height: '100%',
                                          objectFit: 'cover',
                                        }}
                                      />
                                      <IconButton
                                        className="delete-button"
                                        onClick={() => setFotoAEliminar(foto.id)}
                                        sx={{
                                          position: 'absolute',
                                          top: 8,
                                          right: 8,
                                          backgroundColor: 'rgba(0, 0, 0, 0.5)',
                                          color: 'white',
                                          opacity: 0.7,
                                          transition: 'opacity 0.2s',
                                          '&:hover': {
                                            backgroundColor: 'rgba(211, 47, 47, 0.8)',
                                            opacity: 1,
                                          },
                                        }}
                                        size="small"
                                        disabled={isDeletingFoto}
                                      >
                                        <Delete fontSize="small" />
                                      </IconButton>
                                    </Box>
                                  </ImageListItem>
                                ))}
                              </ImageList>
                            ) : (
                              <Alert severity="info">
                                No hay fotos registradas para este pedido
                              </Alert>
                            )}
                          </>
                        )}
                      </Box>
                    </AccordionDetails>
                  </Accordion>

                  {/* Firma del Cliente */}
                  <Accordion expanded={mostrarFirma} onChange={(_, expanded) => setMostrarFirma(expanded)} sx={{ mt: 1 }}>
                    <AccordionSummary expandIcon={<ExpandMore />}>
                      <Box display="flex" alignItems="center" gap={1} width="100%">
                        <EditIcon color="primary" />
                        <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                          Firma del Cliente
                        </Typography>
                        {pedido?.firma && (
                          <Chip
                            label="Registrada"
                            size="small"
                            color="success"
                            sx={{ ml: 'auto' }}
                          />
                        )}
                      </Box>
                    </AccordionSummary>
                    <AccordionDetails>
                      {pedido?.firma && (
                        <Alert severity="info" sx={{ mb: 2 }}>
                          Ya existe una firma registrada. Puedes reemplazarla dibujando una nueva.
                        </Alert>
                      )}
                      <SignatureCanvas
                        onSave={handleSaveFirma}
                        existingSignature={pedido?.firma}
                        isSaving={isUploadingFirma}
                      />
                    </AccordionDetails>
                  </Accordion>

                  {/* Checklist y Finalizar */}
                  <Accordion expanded={mostrarChecklist} onChange={(_, expanded) => setMostrarChecklist(expanded)} sx={{ mt: 1 }}>
                    <AccordionSummary expandIcon={<ExpandMore />}>
                      <Box display="flex" alignItems="center" gap={1} width="100%">
                        <Assignment color="primary" />
                        <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                          Checklist y Finalizar
                        </Typography>
                        {allChecklistCompleted && (
                          <Chip
                            label="Completo"
                            size="small"
                            color="success"
                            sx={{ ml: 'auto' }}
                          />
                        )}
                      </Box>
                    </AccordionSummary>
                    <AccordionDetails>
                      <Box>
                        <Typography variant="h6" gutterBottom>
                          Verificación de Entrega
                        </Typography>
                        <List>
                          {checklist.map((item, index) => (
                            <ListItem key={index}>
                              <Box display="flex" alignItems="center" gap={1} width="100%">
                                {item.completed ? (
                                  <CheckCircle color="success" />
                                ) : (
                                  <Cancel color="error" />
                                )}
                                <Box display="flex" alignItems="center" gap={1} flex={1}>
                                  {item.icon}
                                  <ListItemText
                                    primary={item.label}
                                    secondary={item.completed ? 'Completado' : 'Pendiente'}
                                  />
                                </Box>
                              </Box>
                            </ListItem>
                          ))}
                        </List>

                        {!allChecklistCompleted && (
                          <Alert severity="warning" sx={{ mt: 2 }}>
                            Completa todos los items del checklist antes de finalizar la entrega.
                          </Alert>
                        )}

                        <Button
                          fullWidth
                          variant="contained"
                          color="success"
                          size="large"
                          onClick={handleFinalizarEntrega}
                          disabled={!allChecklistCompleted || isFinalizing}
                          sx={{ mt: 2 }}
                        >
                          {isFinalizing ? 'Finalizando...' : 'Finalizar Entrega'}
                        </Button>
                      </Box>
                    </AccordionDetails>
                  </Accordion>
                </>
              )}
            </CardContent>
          </Card>
        )}

        {/* Navegación entre puntos */}
        <Box display="flex" gap={1} mb={2}>
          <Button
            fullWidth
            variant="outlined"
            startIcon={<NavigateBefore />}
            onClick={handlePuntoAnterior}
            disabled={puntoActualIndex === 0}
          >
            Anterior
          </Button>
          <Button
            fullWidth
            variant="outlined"
            endIcon={<NavigateNext />}
            onClick={handleSiguientePunto}
            disabled={puntoActualIndex >= puntosTotales - 1}
          >
            Siguiente
          </Button>
        </Box>

        {/* Lista de todos los puntos */}
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Todos los Puntos ({puntosTotales})
            </Typography>
            <Stepper activeStep={puntoActualIndex} orientation="vertical">
              {ruta.puntos_entrega?.map((punto, index) => (
                <Step key={punto.id} active={index === puntoActualIndex}>
                  <StepLabel
                    onClick={() => setPuntoActualIndex(index)}
                    sx={{ cursor: 'pointer' }}
                  >
                    <Box display="flex" justifyContent="space-between" alignItems="center" width="100%">
                      <Box>
                        <Typography variant="body1" sx={{ fontWeight: 600 }}>
                          {punto.cliente_nombre}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {punto.direccion}
                        </Typography>
                        {punto.pedidos_ids && punto.pedidos_ids.length > 0 && (
                          <Typography variant="caption" color="primary" sx={{ display: 'block', mt: 0.5 }}>
                            Pedidos: {punto.pedidos_ids.map(id => `#${id}`).join(', ')}
                          </Typography>
                        )}
                        {!punto.pedidos_ids && punto.pedido_id && (
                          <Typography variant="caption" color="primary" sx={{ display: 'block', mt: 0.5 }}>
                            Pedido: #{punto.pedido_id}
                          </Typography>
                        )}
                      </Box>
                      <Chip
                        label={punto.estado}
                        size="small"
                        color={getEstadoColor(punto.estado) as any}
                      />
                    </Box>
                  </StepLabel>
                  <StepContent>
                    <Box sx={{ pl: 2 }}>
                      <Typography variant="body2" color="text.secondary">
                        {punto.bultos} bultos
                        {punto.ventana_horaria_desde && punto.ventana_horaria_hasta && (
                          <> • {formatTime(punto.ventana_horaria_desde)} - {formatTime(punto.ventana_horaria_hasta)}</>
                        )}
                      </Typography>
                      <Button
                        size="small"
                        variant="outlined"
                        startIcon={<Edit />}
                        onClick={() => handleCambiarEstado(punto.id, punto.estado)}
                        sx={{ mt: 1 }}
                      >
                        Cambiar Estado
                      </Button>
                    </Box>
                  </StepContent>
                </Step>
              ))}
            </Stepper>
          </CardContent>
        </Card>
      </Container>

      {/* Dialog para cambiar estado */}
      <Dialog open={openEstadoDialog} onClose={() => setOpenEstadoDialog(false)} fullWidth maxWidth="sm">
        <DialogTitle>Cambiar Estado del Punto de Entrega</DialogTitle>
        <DialogContent>
          <TextField
            fullWidth
            select
            label="Nuevo Estado"
            value={nuevoEstado}
            onChange={(e) => setNuevoEstado(e.target.value)}
            sx={{ mt: 2 }}
          >
            <MenuItem value="Pendiente">Pendiente</MenuItem>
            <MenuItem value="En ruta">En ruta</MenuItem>
            <MenuItem value="Entregado">Entregado</MenuItem>
            <MenuItem value="Entregado parcial">Entregado parcial</MenuItem>
            <MenuItem value="Cliente no recibió">Cliente no recibió</MenuItem>
            <MenuItem value="Rechazado">Rechazado</MenuItem>
            <MenuItem value="Reprogramado">Reprogramado</MenuItem>
          </TextField>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenEstadoDialog(false)}>Cancelar</Button>
          <Button onClick={handleConfirmarEstado} variant="contained" disabled={!nuevoEstado}>
            Confirmar
          </Button>
        </DialogActions>
      </Dialog>

      {/* Dialog para finalizar entrega */}
      <Dialog open={openFinalizarDialog} onClose={() => setOpenFinalizarDialog(false)} fullWidth maxWidth="sm">
        <DialogTitle>Finalizar Entrega</DialogTitle>
        <DialogContent>
          <DialogContentText>
            ¿Estás seguro de que deseas finalizar esta entrega? Esta acción marcará el pedido como finalizado y cambiará el estado del punto de entrega a "Entregado".
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenFinalizarDialog(false)}>Cancelar</Button>
          <Button
            onClick={handleConfirmFinalizar}
            variant="contained"
            color="success"
            disabled={isFinalizing}
          >
            {isFinalizing ? 'Finalizando...' : 'Confirmar'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Dialog para confirmar eliminación de foto */}
      <Dialog open={fotoAEliminar !== null} onClose={() => setFotoAEliminar(null)} fullWidth maxWidth="sm">
        <DialogTitle>Eliminar Foto</DialogTitle>
        <DialogContent>
          <DialogContentText>
            ¿Estás seguro de que deseas eliminar esta foto? Esta acción no se puede deshacer.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setFotoAEliminar(null)} disabled={isDeletingFoto}>
            Cancelar
          </Button>
          <Button
            onClick={() => {
              if (fotoAEliminar !== null && pedidoId) {
                eliminarFoto(fotoAEliminar);
                setFotoAEliminar(null);
              }
            }}
            variant="contained"
            color="error"
            disabled={isDeletingFoto}
          >
            {isDeletingFoto ? 'Eliminando...' : 'Eliminar'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Escáner de Cámara */}
      <CameraScanner
        open={mostrarCamara}
        onClose={() => setMostrarCamara(false)}
        onScanSuccess={(codigo) => {
          escanearCodigo(codigo);
          setCodigosEscaneados((prev) => [...prev, codigo]);
          refetchBultos();
        }}
        onScanError={(error) => {
          toast.error(`Error al escanear: ${error}`);
        }}
      />
    </Box>
  );
};


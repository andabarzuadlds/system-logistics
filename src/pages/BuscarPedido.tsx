import { useState, useRef, useEffect } from 'react';
import {
  Container,
  TextField,
  Button,
  Typography,
  Box,
  Paper,
  Alert,
  Stepper,
  Step,
  StepLabel,
  StepContent,
  Grid,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
} from '@mui/material';
import {
  Search,
  QrCodeScanner,
  PhotoCamera,
  Edit,
  CheckCircle,
  Cancel,
  ArrowBack,
  ArrowForward,
  ContentPaste,
  Inventory,
  LocalShipping,
} from '@mui/icons-material';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { usePedido, useCrearBultos } from '../hooks/usePedido';
import { useBultos } from '../hooks/useBultos';
import { usePhotos } from '../hooks/usePhotos';
import { useFirma } from '../hooks/useFirma';
import { useScannerListener } from '../hooks/useScannerListener';
import { PedidoInfo } from '../components/PedidoInfo';
import { BultoCard } from '../components/BultoCard';
import { UploadPhotos } from '../components/UploadPhotos';
import { SignatureCanvas } from '../components/SignatureCanvas';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { PedidoFinalizadoView } from '../components/PedidoFinalizadoView';

const steps = [
  {
    label: 'Escanear Bultos',
    description: 'Crea y escanea los bultos del pedido',
    icon: <QrCodeScanner />,
  },
  {
    label: 'Fotografías',
    description: 'Sube fotografías del pedido',
    icon: <PhotoCamera />,
  },
  {
    label: 'Firma',
    description: 'Registra la firma del cliente',
    icon: <Edit />,
  },
  {
    label: 'Verificar',
    description: 'Verifica que todo esté correcto',
    icon: <CheckCircle />,
  },
  {
    label: 'Finalizar',
    description: 'Finaliza el pedido',
    icon: <LocalShipping />,
  },
];

export const BuscarPedido: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [pedidoId, setPedidoId] = useState<string>('');
  const [pedidoIdSearch, setPedidoIdSearch] = useState<number | null>(null);
  const [activeStep, setActiveStep] = useState(0);
  const [cantidadBultos, setCantidadBultos] = useState<string>('1');
  const [codigoManual, setCodigoManual] = useState('');
  const [openDialog, setOpenDialog] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  // Cargar el ID del pedido desde los query params al montar el componente o cuando cambie la URL
  useEffect(() => {
    const idFromUrl = searchParams.get('id');
    if (idFromUrl) {
      const id = parseInt(idFromUrl);
      if (!isNaN(id) && id > 0) {
        // Solo actualizar si el ID es diferente al actual para evitar actualizaciones innecesarias
        if (id !== pedidoIdSearch) {
          setPedidoId(idFromUrl);
          setPedidoIdSearch(id);
        }
      }
    }

  }, [searchParams]);

  const { pedido, isLoading, error, finalizarPedido, isFinalizing } = usePedido(pedidoIdSearch);
  const { bultos, refetch: refetchBultos } = useBultos(pedidoIdSearch);
  const { fotos, subirFotos, isUploading: isUploadingPhotos } = usePhotos(pedidoIdSearch);
  const { subirFirma, isUploading: isUploadingFirma } = useFirma(pedidoIdSearch!);
  const crearBultosMutation = useCrearBultos(pedidoIdSearch!);

  const { escanearCodigo } = useScannerListener({
    pedidoId: pedidoIdSearch,
    enabled: !!pedidoIdSearch && activeStep === 0,
    onScanSuccess: () => {
      refetchBultos();
    },
  });

  const handleSearch = () => {
    const id = parseInt(pedidoId);
    if (isNaN(id) || id <= 0) {
      return;
    }
    setPedidoIdSearch(id);
    setActiveStep(0);
    // Actualizar la URL con el ID del pedido para mantenerlo al navegar
    setSearchParams({ id: id.toString() });
  };

  const handleNext = () => {
    setActiveStep((prevActiveStep) => prevActiveStep + 1);
  };

  const handleBack = () => {
    setActiveStep((prevActiveStep) => prevActiveStep - 1);
  };

  const handleCrearBultos = async () => {
    if (!pedidoIdSearch) return;
    const cantidad = parseInt(cantidadBultos);
    if (isNaN(cantidad) || cantidad <= 0) return;

    try {
      await crearBultosMutation.mutateAsync({ cantidad });
      refetchBultos();
    } catch (error) {
      // Error manejado por el hook
    }
  };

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

  const handleSaveFirma = (signatureBase64: string) => {
    subirFirma(signatureBase64);
  };

  const handleFinalizar = () => {
    setOpenDialog(true);
  };

  const handleConfirmFinalizar = async () => {
    try {
      await finalizarPedido();
      setOpenDialog(false);
      // Refrescar todos los datos después de finalizar
      setTimeout(() => {
        refetchBultos();
        // El hook usePedido ya invalida las queries, solo necesitamos esperar
      }, 500);
    } catch (error) {
      // Error manejado por el hook
    }
  };

  // Verificar si el pedido está finalizado
  const isPedidoFinalizado = (estado: string | number | undefined): boolean => {
    if (!estado) return false;
    const estadoStr = String(estado);
    const estadoNum = Number(estado);
    // Estados finalizados: 5 (checklist completo), 9, 9.1, 10, o strings como "entregado", "completado"
    return (
      estadoNum === 5 ||
      estadoStr.toLowerCase() === 'entregado' ||
      estadoStr.toLowerCase() === 'completado' ||
      estadoStr.toLowerCase() === 'finalizado'
    );
  };

  const pedidoFinalizado = pedido ? isPedidoFinalizado(pedido.estado) : false;

  // Verificar completitud de pasos
  const bultosCreados = bultos.length > 0;
  const bultosEscaneados = bultos.every((b) => b.estado === 'escaneado' || b.estado === 'entregado');
  const fotosSubidas = fotos.length > 0;
  const firmaRegistrada = !!pedido?.firma;
  const todoCompleto = bultosCreados && bultosEscaneados && fotosSubidas && firmaRegistrada;

  const checklist = [
    {
      label: 'Bultos creados',
      completed: bultosCreados,
      icon: <Inventory />,
    },
    {
      label: 'Bultos escaneados',
      completed: bultosEscaneados,
      icon: <QrCodeScanner />,
    },
    {
      label: 'Fotos subidas',
      completed: fotosSubidas,
      icon: <PhotoCamera />,
    },
    {
      label: 'Firma registrada',
      completed: firmaRegistrada,
      icon: <Edit />,
    },
  ];

  // Renderizar contenido del paso
  const renderStepContent = (step: number) => {
    switch (step) {
      case 0: // Escanear Bultos
        return (
          <Box>
            {!bultosCreados ? (
              <Paper sx={{ p: 3, mb: 3 }}>
                <Typography variant="h6" gutterBottom>
                  Crear Bultos
                </Typography>
                <Box display="flex" gap={2} alignItems="flex-end" mb={2}>
                  <TextField
                    label="Cantidad de bultos"
                    type="number"
                    value={cantidadBultos}
                    onChange={(e) => setCantidadBultos(e.target.value)}
                    inputProps={{ min: 1, max: 100 }}
                    sx={{ flexGrow: 1 }}
                  />
                  <Button
                    variant="contained"
                    onClick={handleCrearBultos}
                    disabled={crearBultosMutation.isPending}
                    startIcon={<Inventory />}
                  >
                    {crearBultosMutation.isPending ? 'Creando...' : 'Crear Bultos'}
                  </Button>
                </Box>
              </Paper>
            ) : (
              <>
                <Paper sx={{ p: 3, mb: 3 }}>
                  <Typography variant="h6" gutterBottom>
                    Escanear Bultos
                  </Typography>
                  <Alert severity="info" sx={{ mb: 2 }}>
                    {bultosEscaneados
                      ? 'Todos los bultos han sido escaneados'
                      : `Escanea los ${bultos.length} bulto(s) del pedido`}
                  </Alert>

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
                      placeholder="Escanea el QR o pega el código aquí"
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
                </Paper>

                <Grid container spacing={2}>
                  {bultos.map((bulto) => (
                    <Grid item xs={12} sm={6} md={4} key={bulto.id}>
                      <BultoCard
                        bulto={bulto}
                        totalBultos={bultos.length}
                        onVerEtiqueta={(b) => {
                          const url = `https://api.dlds.cl/api/pedidos/${pedidoIdSearch}/bultos/${b.id}/etiqueta`;
                          window.open(url, '_blank');
                        }}
                      />
                    </Grid>
                  ))}
                </Grid>
              </>
            )}
          </Box>
        );

      case 1: // Fotografías
        return (
          <Box>
            <UploadPhotos
              onUpload={subirFotos}
              existingPhotos={fotos.map((f) => f.url)}
              maxPhotos={10}
              maxSizeMB={5}
              isUploading={isUploadingPhotos}
            />
          </Box>
        );

      case 2: // Firma
        return (
          <Box>
            {pedido?.firma && (
              <Alert severity="info" sx={{ mb: 3 }}>
                Ya existe una firma registrada para este pedido. Puedes reemplazarla dibujando una nueva.
              </Alert>
            )}
            <SignatureCanvas
              onSave={handleSaveFirma}
              existingSignature={pedido?.firma}
              isSaving={isUploadingFirma}
            />
          </Box>
        );

      case 3: // Verificar
        return (
          <Box>
            <Paper sx={{ p: 3, mb: 3 }}>
              <Typography variant="h6" gutterBottom>
                Checklist de Verificación
              </Typography>
              <List>
                {checklist.map((item, index) => (
                  <ListItem key={index}>
                    <ListItemIcon>
                      {item.completed ? (
                        <CheckCircle color="success" />
                      ) : (
                        <Cancel color="error" />
                      )}
                    </ListItemIcon>
                    <ListItemText
                      primary={item.label}
                      secondary={item.completed ? 'Completado' : 'Pendiente'}
                    />
                  </ListItem>
                ))}
              </List>
            </Paper>

            {!todoCompleto && (
              <Alert severity="warning">
                Completa todos los items antes de finalizar el pedido.
              </Alert>
            )}

            {todoCompleto && (
              <Alert severity="success">
                ¡Todo está listo! Puedes proceder a finalizar el pedido.
              </Alert>
            )}
          </Box>
        );

      case 4: // Finalizar
        return (
          <Box>
            <Paper sx={{ p: 3, mb: 3 }}>
              <Typography variant="h6" gutterBottom>
                Resumen del Pedido
              </Typography>
              <List>
                <ListItem>
                  <ListItemText
                    primary="Bultos"
                    secondary={`${bultos.length} bulto(s) - ${bultos.filter((b) => b.estado === 'escaneado').length} escaneado(s)`}
                  />
                </ListItem>
                <ListItem>
                  <ListItemText
                    primary="Fotografías"
                    secondary={`${fotos.length} foto(s) subida(s)`}
                  />
                </ListItem>
                <ListItem>
                  <ListItemText
                    primary="Firma"
                    secondary={firmaRegistrada ? 'Registrada' : 'No registrada'}
                  />
                </ListItem>
              </List>
            </Paper>

            <Box display="flex" justifyContent="center">
              <Button
                variant="contained"
                color="success"
                size="large"
                onClick={handleFinalizar}
                disabled={!todoCompleto || isFinalizing}
                sx={{ minWidth: 200, py: 1.5 }}
                startIcon={<CheckCircle />}
              >
                {isFinalizing ? 'Finalizando...' : 'Finalizar Entrega'}
              </Button>
            </Box>
          </Box>
        );

      default:
        return null;
    }
  };

  return (
    <Container maxWidth="lg" sx={{ py: { xs: 2, sm: 3 }, px: { xs: 1, sm: 3 } }}>
      <Box display="flex" alignItems="center" mb={3} flexWrap="wrap" gap={1}>
        <Button
          startIcon={<ArrowBack />}
          onClick={() => navigate('/')}
          sx={{ minHeight: '48px' }}
          size="large"
        >
          Volver
        </Button>
        <Typography
          variant="h4"
          component="h1"
          sx={{
            fontWeight: 700,
            fontSize: { xs: '1.5rem', sm: '2rem' },
            flexGrow: 1,
          }}
        >
          Buscar Pedido
        </Typography>
      </Box>

      <Paper
        sx={{
          p: { xs: 2, sm: 3 },
          mb: 3,
          borderRadius: 3,
        }}
      >
        <Box
          display="flex"
          gap={2}
          flexDirection={{ xs: 'column', sm: 'row' }}
          alignItems={{ xs: 'stretch', sm: 'center' }}
        >
          <TextField
            fullWidth
            label="ID del Pedido"
            type="number"
            value={pedidoId}
            onChange={(e) => setPedidoId(e.target.value)}
            onKeyPress={(e) => {
              if (e.key === 'Enter') {
                handleSearch();
              }
            }}
            placeholder="Ingresa el ID del pedido"
            sx={{ flexGrow: 1 }}
            InputProps={{
              style: { fontSize: '1rem' },
            }}
          />
          <Button
            variant="contained"
            startIcon={<Search />}
            onClick={handleSearch}
            disabled={!pedidoId}
            sx={{
              minWidth: { xs: '100%', sm: 150 },
              minHeight: '48px',
              fontSize: '1rem',
            }}
            size="large"
          >
            Buscar
          </Button>
        </Box>
      </Paper>

      {isLoading && <LoadingSpinner />}

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error instanceof Error
            ? error.message
            : 'Error al buscar el pedido. Verifica el ID e intenta nuevamente.'}
        </Alert>
      )}

      {pedido && (
        <>
          <PedidoInfo pedido={pedido} />

          {pedidoFinalizado ? (
            // Vista de pedido finalizado
            <PedidoFinalizadoView
              pedido={pedido}
              bultos={bultos}
              fotos={fotos.map((f) => ({ id: f.id, url: f.url }))}
            />
          ) : (
            // Vista de proceso (stepper)
            <Paper sx={{ p: { xs: 2, sm: 3 }, mb: 3 }}>
              <Stepper activeStep={activeStep} orientation="vertical">
                {steps.map((step, index) => (
                  <Step key={step.label}>
                    <StepLabel
                      optional={
                        index === steps.length - 1 ? (
                          <Typography variant="caption">Último paso</Typography>
                        ) : null
                      }
                      icon={step.icon}
                    >
                      {step.label}
                    </StepLabel>
                    <StepContent>
                      <Typography variant="body2" color="text.secondary" mb={2}>
                        {step.description}
                      </Typography>
                      {renderStepContent(index)}
                      <Box sx={{ mb: 2, mt: 3 }}>
                        <div>
                          <Button
                            variant="contained"
                            onClick={handleNext}
                            sx={{ mt: 1, mr: 1 }}
                            disabled={
                              (index === 0 && !bultosEscaneados) ||
                              (index === 3 && !todoCompleto)
                            }
                            endIcon={<ArrowForward />}
                          >
                            {index === steps.length - 1 ? 'Finalizar' : 'Siguiente'}
                          </Button>
                          <Button
                            disabled={index === 0}
                            onClick={handleBack}
                            sx={{ mt: 1, mr: 1 }}
                            startIcon={<ArrowBack />}
                          >
                            Atrás
                          </Button>
                        </div>
                      </Box>
                    </StepContent>
                  </Step>
                ))}
              </Stepper>
            </Paper>
          )}
        </>
      )}

      <Dialog open={openDialog} onClose={() => setOpenDialog(false)}>
        <DialogTitle>Confirmar Finalización</DialogTitle>
        <DialogContent>
          <DialogContentText>
            ¿Estás seguro de que deseas finalizar este pedido? Esta acción no se puede deshacer.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDialog(false)}>Cancelar</Button>
          <Button
            onClick={handleConfirmFinalizar}
            variant="contained"
            color="success"
            autoFocus
          >
            Confirmar
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

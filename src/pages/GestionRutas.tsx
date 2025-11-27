import { useState } from 'react';
import {
  Container,
  Typography,
  Box,
  Button,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  Grid,
  Card,
  CardContent,
  CardActions,
  Tabs,
  Tab,
  Alert,
  Tooltip,
  useMediaQuery,
  useTheme,
  Divider,
} from '@mui/material';
import {
  ArrowBack,
  Add,
  Edit,
  Delete,
  Visibility,
  Route,
  LocalShipping,
  Person,
  DirectionsCar,
  Refresh,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useRutas, useDeleteRuta } from '../hooks/useRutas';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { FormularioRuta } from '../components/FormularioRuta';
import { VerRutaDetalle } from '../components/VerRutaDetalle';

export const GestionRutas: React.FC = () => {
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const [tabValue, setTabValue] = useState(0);
  const [openDialog, setOpenDialog] = useState(false);
  const [openVerDialog, setOpenVerDialog] = useState(false);
  const [rutaSeleccionada, setRutaSeleccionada] = useState<number | null>(null);

  const estados = ['Planificada', 'En ruta', 'Finalizada', 'Cancelada'];
  const estadoFiltro = tabValue === 0 ? '' : estados[tabValue - 1];

  const { data: rutas = [], isLoading, refetch } = useRutas({
    estado: estadoFiltro || undefined,
  });

  const deleteRuta = useDeleteRuta();

  const handleTabChange = (_event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  const handleCrearRuta = () => {
    setRutaSeleccionada(null);
    setOpenDialog(true);
  };

  const handleEditarRuta = (rutaId: number) => {
    setRutaSeleccionada(rutaId);
    setOpenDialog(true);
  };

  const handleVerRuta = (rutaId: number) => {
    setRutaSeleccionada(rutaId);
    setOpenVerDialog(true);
  };

  const handleEliminarRuta = async (rutaId: number) => {
    if (window.confirm('¿Estás seguro de eliminar esta ruta?')) {
      deleteRuta.mutate(rutaId);
    }
  };


  const getEstadoColor = (estado: string) => {
    switch (estado) {
      case 'Planificada':
        return 'default';
      case 'En ruta':
        return 'primary';
      case 'Finalizada':
        return 'success';
      case 'Cancelada':
        return 'error';
      default:
        return 'default';
    }
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return 'No especificada';
    try {
      const date = new Date(dateString);
      return date.toLocaleString('es-CL', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return dateString;
    }
  };

  return (
    <Container maxWidth="xl" sx={{ py: { xs: 2, sm: 3 }, px: { xs: 1, sm: 3 } }}>
      {/* Header mobile-first */}
      <Box mb={3}>
        <Box display="flex" alignItems="center" mb={2} gap={1}>
          <Button
            startIcon={<ArrowBack />}
            onClick={() => navigate('/')}
            sx={{ 
              minHeight: { xs: '44px', sm: '48px' },
            }}
            size={isMobile ? 'medium' : 'large'}
          >
            <Box component="span" sx={{ display: { xs: 'none', sm: 'inline' } }}>
              Volver
            </Box>
          </Button>
          <Typography
            variant="h4"
            component="h1"
            sx={{
              fontWeight: 700,
              fontSize: { xs: '1.25rem', sm: '1.75rem', md: '2rem' },
              flexGrow: 1,
            }}
          >
            Gestor de Rutas
          </Typography>
        </Box>
        
        {/* Botones de acción - Mobile first */}
        <Box
          display="flex"
          gap={1.5}
          sx={{
            flexDirection: { xs: 'column', sm: 'row' },
          }}
        >
          <Button
            startIcon={<Add />}
            onClick={handleCrearRuta}
            variant="contained"
            fullWidth={isMobile}
            sx={{
              minHeight: { xs: '48px', sm: '48px' },
              order: { xs: 1, sm: 3 },
              fontWeight: 600,
              fontSize: { xs: '0.95rem', sm: '1rem' },
              borderRadius: 2,
            }}
          >
            Nueva Ruta
          </Button>
          <Button
            startIcon={<Refresh />}
            onClick={() => refetch()}
            variant="outlined"
            fullWidth={isMobile}
            sx={{
              minHeight: { xs: '48px', sm: '48px' },
              order: { xs: 2, sm: 1 },
              fontSize: { xs: '0.95rem', sm: '1rem' },
              borderRadius: 2,
            }}
          >
            Actualizar
          </Button>
          <Button
            startIcon={<DirectionsCar />}
            onClick={() => navigate('/gestion-vehiculos-personas')}
            variant="outlined"
            fullWidth={isMobile}
            sx={{
              minHeight: { xs: '48px', sm: '48px' },
              order: { xs: 3, sm: 2 },
              fontSize: { xs: '0.95rem', sm: '1rem' },
              borderRadius: 2,
            }}
          >
            Vehículos/Personas
          </Button>
        </Box>
      </Box>

      {/* Estadísticas rápidas */}
      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center" justifyContent="space-between">
                <Box>
                  <Typography variant="body2" color="text.secondary" gutterBottom>
                    Total Rutas
                  </Typography>
                  <Typography variant="h4" sx={{ fontWeight: 700 }}>
                    {rutas.length}
                  </Typography>
                </Box>
                <Route sx={{ fontSize: 40, color: 'primary.main' }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center" justifyContent="space-between">
                <Box>
                  <Typography variant="body2" color="text.secondary" gutterBottom>
                    Planificadas
                  </Typography>
                  <Typography variant="h4" sx={{ fontWeight: 700 }}>
                    {rutas.filter((r) => r.estado === 'Planificada').length}
                  </Typography>
                </Box>
                <LocalShipping sx={{ fontSize: 40, color: 'warning.main' }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center" justifyContent="space-between">
                <Box>
                  <Typography variant="body2" color="text.secondary" gutterBottom>
                    En Ruta
                  </Typography>
                  <Typography variant="h4" sx={{ fontWeight: 700 }}>
                    {rutas.filter((r) => r.estado === 'En ruta').length}
                  </Typography>
                </Box>
                <DirectionsCar sx={{ fontSize: 40, color: 'info.main' }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center" justifyContent="space-between">
                <Box>
                  <Typography variant="body2" color="text.secondary" gutterBottom>
                    Finalizadas
                  </Typography>
                  <Typography variant="h4" sx={{ fontWeight: 700 }}>
                    {rutas.filter((r) => r.estado === 'Finalizada').length}
                  </Typography>
                </Box>
                <Route sx={{ fontSize: 40, color: 'success.main' }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Tabs para filtrar por estado */}
      <Paper sx={{ mb: 3 }}>
        <Tabs
          value={tabValue}
          onChange={handleTabChange}
          aria-label="filtros de rutas"
          sx={{ borderBottom: 1, borderColor: 'divider' }}
        >
          <Tab label="Todas" sx={{ minHeight: 72 }} />
          <Tab label="Planificadas" sx={{ minHeight: 72 }} />
          <Tab label="En Ruta" sx={{ minHeight: 72 }} />
          <Tab label="Finalizadas" sx={{ minHeight: 72 }} />
          <Tab label="Canceladas" sx={{ minHeight: 72 }} />
        </Tabs>
      </Paper>

      {/* Lista de Rutas - Cards en móvil, Tabla en desktop */}
      {isLoading ? (
        <LoadingSpinner />
      ) : rutas.length === 0 ? (
        <Paper sx={{ p: 4 }}>
          <Alert severity="info">No hay rutas para mostrar</Alert>
        </Paper>
      ) : isMobile ? (
        // Vista de Cards para móvil
        <Box>
          {rutas.map((ruta) => (
            <Card key={ruta.id} sx={{ mb: 2 }}>
              <CardContent>
                <Box display="flex" justifyContent="space-between" alignItems="start" mb={2}>
                  <Box>
                    <Typography variant="h6" sx={{ fontWeight: 700 }}>
                      Ruta #{ruta.id}
                    </Typography>
                    <Chip
                      label={ruta.estado}
                      color={getEstadoColor(ruta.estado) as any}
                      size="small"
                      sx={{ mt: 0.5 }}
                    />
                  </Box>
                </Box>

                <Divider sx={{ my: 2 }} />

                <Grid container spacing={2}>
                  <Grid item xs={12}>
                    <Box display="flex" alignItems="center" gap={1}>
                      <DirectionsCar color="action" fontSize="small" />
                      <Typography variant="body2" color="text.secondary">
                        Vehículo:
                      </Typography>
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>
                        {ruta.vehiculo?.patente || 'N/A'}
                      </Typography>
                    </Box>
                  </Grid>

                  <Grid item xs={12}>
                    <Box display="flex" alignItems="center" gap={1}>
                      <Person color="action" fontSize="small" />
                      <Typography variant="body2" color="text.secondary">
                        Chofer:
                      </Typography>
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>
                        {ruta.chofer?.nombre || 'N/A'}
                      </Typography>
                    </Box>
                  </Grid>

                  {ruta.pioneta && (
                    <Grid item xs={12}>
                      <Box display="flex" alignItems="center" gap={1}>
                        <Person color="action" fontSize="small" />
                        <Typography variant="body2" color="text.secondary">
                          Pioneta:
                        </Typography>
                        <Typography variant="body2">
                          {ruta.pioneta.nombre}
                        </Typography>
                      </Box>
                    </Grid>
                  )}

                  <Grid item xs={12}>
                    <Typography variant="body2" color="text.secondary">
                      Fecha Salida:
                    </Typography>
                    <Typography variant="body2">
                      {formatDate(ruta.fecha_hora_salida)}
                    </Typography>
                  </Grid>

                  <Grid item xs={6}>
                    <Typography variant="body2" color="text.secondary">
                      Puntos:
                    </Typography>
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>
                      {ruta.puntos_entrega?.length || 0}
                    </Typography>
                  </Grid>

                  <Grid item xs={6}>
                    <Typography variant="body2" color="text.secondary">
                      Bultos:
                    </Typography>
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>
                      {ruta.cantidad_bultos_total}
                    </Typography>
                  </Grid>
                </Grid>
              </CardContent>
              <CardActions sx={{ px: 2, pb: 2, flexWrap: 'wrap', gap: 1 }}>
                <Button
                  fullWidth
                  variant="contained"
                  startIcon={<LocalShipping />}
                  onClick={() => navigate(`/ruta/${ruta.id}/vista-chofer`)}
                  size="medium"
                >
                  Vista Chofer
                </Button>
                <Button
                  fullWidth
                  variant="outlined"
                  startIcon={<Visibility />}
                  onClick={() => handleVerRuta(ruta.id)}
                  size="medium"
                >
                  Ver Detalles
                </Button>
                <Box display="flex" gap={1} width="100%">
                  <Button
                    variant="outlined"
                    startIcon={<Edit />}
                    onClick={() => handleEditarRuta(ruta.id)}
                    size="medium"
                    sx={{ flex: 1 }}
                  >
                    Editar
                  </Button>
                  <Button
                    variant="outlined"
                    color="error"
                    startIcon={<Delete />}
                    onClick={() => handleEliminarRuta(ruta.id)}
                    size="medium"
                    sx={{ flex: 1 }}
                  >
                    Eliminar
                  </Button>
                </Box>
              </CardActions>
            </Card>
          ))}
        </Box>
      ) : (
        // Vista de Tabla para desktop
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell sx={{ fontWeight: 700 }}>ID</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Vehículo</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Chofer</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Pioneta</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Fecha Salida</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Puntos</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Bultos</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Estado</TableCell>
                <TableCell sx={{ fontWeight: 700 }} align="center">
                  Acciones
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {rutas.map((ruta) => (
                <TableRow key={ruta.id} hover>
                  <TableCell>
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>
                      #{ruta.id}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Box display="flex" alignItems="center" gap={1}>
                      <DirectionsCar fontSize="small" color="action" />
                      <Typography variant="body2">
                        {ruta.vehiculo?.patente || 'N/A'}
                      </Typography>
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Box display="flex" alignItems="center" gap={1}>
                      <Person fontSize="small" color="action" />
                      <Typography variant="body2">
                        {ruta.chofer?.nombre || 'N/A'}
                      </Typography>
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2">
                      {ruta.pioneta?.nombre || 'Sin pioneta'}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2">
                      {formatDate(ruta.fecha_hora_salida)}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2">
                      {ruta.puntos_entrega?.length || 0} puntos
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>
                      {ruta.cantidad_bultos_total}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={ruta.estado}
                      color={getEstadoColor(ruta.estado) as any}
                      size="small"
                      sx={{ fontWeight: 600 }}
                    />
                  </TableCell>
                  <TableCell align="center">
                    <Box display="flex" gap={0.5} justifyContent="center">
                      <Tooltip title="Vista Chofer (Móvil)">
                        <IconButton
                          color="primary"
                          onClick={() => navigate(`/ruta/${ruta.id}/vista-chofer`)}
                          size="small"
                        >
                          <LocalShipping />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Ver detalles">
                        <IconButton
                          color="info"
                          onClick={() => handleVerRuta(ruta.id)}
                          size="small"
                        >
                          <Visibility />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Editar">
                        <IconButton
                          color="info"
                          onClick={() => handleEditarRuta(ruta.id)}
                          size="small"
                        >
                          <Edit />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Eliminar">
                        <IconButton
                          color="error"
                          onClick={() => handleEliminarRuta(ruta.id)}
                          size="small"
                        >
                          <Delete />
                        </IconButton>
                      </Tooltip>
                    </Box>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      {/* Dialog para crear/editar ruta */}
      <Dialog
        open={openDialog}
        onClose={() => setOpenDialog(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          {rutaSeleccionada ? 'Editar Ruta' : 'Nueva Ruta'}
        </DialogTitle>
        <DialogContent>
          <FormularioRuta
            rutaId={rutaSeleccionada}
            onSuccess={() => {
              setOpenDialog(false);
              refetch();
            }}
            onCancel={() => setOpenDialog(false)}
          />
        </DialogContent>
      </Dialog>

      {/* Dialog para ver detalles de ruta */}
      <Dialog
        open={openVerDialog}
        onClose={() => setOpenVerDialog(false)}
        maxWidth="lg"
        fullWidth
      >
        <DialogTitle>Detalles de Ruta #{rutaSeleccionada}</DialogTitle>
        <DialogContent>
          {rutaSeleccionada && (
            <VerRutaDetalle
              rutaId={rutaSeleccionada}
              onClose={() => setOpenVerDialog(false)}
            />
          )}
        </DialogContent>
      </Dialog>
    </Container>
  );
};


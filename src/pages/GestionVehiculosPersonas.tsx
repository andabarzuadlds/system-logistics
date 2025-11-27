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
  DialogActions,
  TextField,
  MenuItem,
  Grid,
  Tabs,
  Tab,
  Alert,
  Tooltip,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import {
  ArrowBack,
  Add,
  Edit,
  Delete,
  DirectionsCar,
  Person,
  Refresh,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useVehiculos, usePersonas } from '../hooks/useRutas';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { Vehiculo, Persona } from '../api/rutas';
import http from '../api/http';
import { toast } from 'react-toastify';

export const GestionVehiculosPersonas: React.FC = () => {
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const [tabValue, setTabValue] = useState(0);
  const [openDialog, setOpenDialog] = useState(false);
  const [editingItem, setEditingItem] = useState<Vehiculo | Persona | null>(null);
  const [formData, setFormData] = useState<any>({});

  const { data: vehiculos = [], isLoading: isLoadingVehiculos, refetch: refetchVehiculos } = useVehiculos();
  const { data: personas = [], isLoading: isLoadingPersonas, refetch: refetchPersonas } = usePersonas();

  const isLoading = tabValue === 0 ? isLoadingVehiculos : isLoadingPersonas;
  const items = tabValue === 0 ? vehiculos : personas;

  const handleTabChange = (_event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
    setEditingItem(null);
    setFormData({});
  };

  const handleCrear = () => {
    setEditingItem(null);
    if (tabValue === 0) {
      setFormData({ patente: '', descripcion: '', capacidad_bultos: 0, activo: true });
    } else {
      setFormData({ nombre: '', rut: '', rol: 'chofer' });
    }
    setOpenDialog(true);
  };

  const handleEditar = (item: Vehiculo | Persona) => {
    setEditingItem(item);
    setFormData(item);
    setOpenDialog(true);
  };

  const handleEliminar = async (id: number) => {
    if (window.confirm('¿Estás seguro de eliminar este elemento?')) {
      try {
        const endpoint = tabValue === 0 ? `/api/vehiculos/${id}` : `/api/personas/${id}`;
        await http.delete(endpoint);
        toast.success('Elemento eliminado correctamente');
        if (tabValue === 0) {
          refetchVehiculos();
        } else {
          refetchPersonas();
        }
      } catch (error: any) {
        toast.error(error.response?.data?.message || 'Error al eliminar');
      }
    }
  };

  const handleGuardar = async () => {
    try {
      if (tabValue === 0) {
        const endpoint = editingItem
          ? `/api/vehiculos/${editingItem.id}`
          : '/api/vehiculos';
        const method = editingItem ? 'put' : 'post';
        await http[method](endpoint, formData);
        toast.success(editingItem ? 'Vehículo actualizado' : 'Vehículo creado');
        refetchVehiculos();
      } else {
        const endpoint = editingItem
          ? `/api/personas/${editingItem.id}`
          : '/api/personas';
        const method = editingItem ? 'put' : 'post';
        await http[method](endpoint, formData);
        toast.success(editingItem ? 'Persona actualizada' : 'Persona creada');
        refetchPersonas();
      }
      setOpenDialog(false);
      setEditingItem(null);
      setFormData({});
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Error al guardar');
    }
  };

  return (
    <Container maxWidth="xl" sx={{ py: { xs: 2, sm: 3 }, px: { xs: 1, sm: 3 } }}>
      {/* Header mobile-first */}
      <Box mb={3}>
        <Box display="flex" alignItems="center" mb={2} gap={1}>
          <Button
          startIcon={<ArrowBack />}
          onClick={() => navigate('/gestion-rutas')}
          sx={{ 
            minHeight: { xs: '44px', sm: '48px' },
            minWidth: { xs: 'auto', sm: 'auto' },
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
            Gestión de Vehículos y Personas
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
            onClick={handleCrear}
            variant="contained"
            fullWidth={isMobile}
            sx={{
              minHeight: { xs: '48px', sm: '48px' },
              order: { xs: 1, sm: 2 },
              fontWeight: 600,
              fontSize: { xs: '0.95rem', sm: '1rem' },
              borderRadius: 2,
            }}
          >
            Nuevo {tabValue === 0 ? 'Vehículo' : 'Persona'}
          </Button>
          <Button
            startIcon={<Refresh />}
            onClick={() => (tabValue === 0 ? refetchVehiculos() : refetchPersonas())}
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
        </Box>
      </Box>

      {/* Tabs */}
      <Paper sx={{ mb: 3 }}>
        <Tabs
          value={tabValue}
          onChange={handleTabChange}
          aria-label="gestión de vehículos y personas"
          sx={{ borderBottom: 1, borderColor: 'divider' }}
        >
          <Tab
            icon={<DirectionsCar />}
            iconPosition="start"
            label="Vehículos"
            sx={{ minHeight: 72 }}
          />
          <Tab
            icon={<Person />}
            iconPosition="start"
            label="Personas"
            sx={{ minHeight: 72 }}
          />
        </Tabs>
      </Paper>

      {/* Tabla */}
      {isLoading ? (
        <LoadingSpinner />
      ) : (
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                {tabValue === 0 ? (
                  <>
                    <TableCell sx={{ fontWeight: 700 }}>Patente</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Descripción</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Capacidad Bultos</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Estado</TableCell>
                    <TableCell sx={{ fontWeight: 700 }} align="center">
                      Acciones
                    </TableCell>
                  </>
                ) : (
                  <>
                    <TableCell sx={{ fontWeight: 700 }}>Nombre</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>RUT</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Rol</TableCell>
                    <TableCell sx={{ fontWeight: 700 }} align="center">
                      Acciones
                    </TableCell>
                  </>
                )}
              </TableRow>
            </TableHead>
            <TableBody>
              {items.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={tabValue === 0 ? 5 : 4}
                    align="center"
                    sx={{ py: 4 }}
                  >
                    <Alert severity="info">
                      No hay {tabValue === 0 ? 'vehículos' : 'personas'} para mostrar
                    </Alert>
                  </TableCell>
                </TableRow>
              ) : (
                items.map((item) => (
                  <TableRow key={item.id} hover>
                    {tabValue === 0 ? (
                      <>
                        <TableCell>
                          <Typography variant="body2" sx={{ fontWeight: 600 }}>
                            {(item as Vehiculo).patente}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2">
                            {(item as Vehiculo).descripcion || '-'}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2">
                            {(item as Vehiculo).capacidad_bultos}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={(item as Vehiculo).activo ? 'Activo' : 'Inactivo'}
                            color={(item as Vehiculo).activo ? 'success' : 'default'}
                            size="small"
                          />
                        </TableCell>
                        <TableCell align="center">
                          <Box 
                            display="flex" 
                            gap={1} 
                            justifyContent="center"
                            sx={{
                              flexDirection: { xs: 'row', sm: 'row' },
                            }}
                          >
                            <Tooltip title="Editar">
                              <IconButton
                                color="primary"
                                onClick={() => handleEditar(item)}
                                size={isMobile ? 'medium' : 'small'}
                                sx={{
                                  minWidth: { xs: '44px', sm: 'auto' },
                                  minHeight: { xs: '44px', sm: 'auto' },
                                  bgcolor: { xs: 'primary.light', sm: 'transparent' },
                                  '&:hover': {
                                    bgcolor: { xs: 'primary.main', sm: 'action.hover' },
                                  },
                                }}
                              >
                                <Edit />
                              </IconButton>
                            </Tooltip>
                            <Tooltip title="Eliminar">
                              <IconButton
                                color="error"
                                onClick={() => handleEliminar(item.id)}
                                size={isMobile ? 'medium' : 'small'}
                                sx={{
                                  minWidth: { xs: '44px', sm: 'auto' },
                                  minHeight: { xs: '44px', sm: 'auto' },
                                  bgcolor: { xs: 'error.light', sm: 'transparent' },
                                  '&:hover': {
                                    bgcolor: { xs: 'error.main', sm: 'action.hover' },
                                  },
                                }}
                              >
                                <Delete />
                              </IconButton>
                            </Tooltip>
                          </Box>
                        </TableCell>
                      </>
                    ) : (
                      <>
                        <TableCell>
                          <Typography variant="body2" sx={{ fontWeight: 600 }}>
                            {(item as Persona).nombre}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2">{(item as Persona).rut}</Typography>
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={(item as Persona).rol}
                            color={(item as Persona).rol === 'chofer' ? 'primary' : 'secondary'}
                            size="small"
                          />
                        </TableCell>
                        <TableCell align="center">
                          <Box 
                            display="flex" 
                            gap={1} 
                            justifyContent="center"
                            sx={{
                              flexDirection: { xs: 'row', sm: 'row' },
                            }}
                          >
                            <Tooltip title="Editar">
                              <IconButton
                                color="primary"
                                onClick={() => handleEditar(item)}
                                size={isMobile ? 'medium' : 'small'}
                                sx={{
                                  minWidth: { xs: '44px', sm: 'auto' },
                                  minHeight: { xs: '44px', sm: 'auto' },
                                  bgcolor: { xs: 'primary.light', sm: 'transparent' },
                                  '&:hover': {
                                    bgcolor: { xs: 'primary.main', sm: 'action.hover' },
                                  },
                                }}
                              >
                                <Edit />
                              </IconButton>
                            </Tooltip>
                            <Tooltip title="Eliminar">
                              <IconButton
                                color="error"
                                onClick={() => handleEliminar(item.id)}
                                size={isMobile ? 'medium' : 'small'}
                                sx={{
                                  minWidth: { xs: '44px', sm: 'auto' },
                                  minHeight: { xs: '44px', sm: 'auto' },
                                  bgcolor: { xs: 'error.light', sm: 'transparent' },
                                  '&:hover': {
                                    bgcolor: { xs: 'error.main', sm: 'action.hover' },
                                  },
                                }}
                              >
                                <Delete />
                              </IconButton>
                            </Tooltip>
                          </Box>
                        </TableCell>
                      </>
                    )}
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      {/* Dialog para crear/editar */}
      <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>
          {editingItem
            ? `Editar ${tabValue === 0 ? 'Vehículo' : 'Persona'}`
            : `Nuevo ${tabValue === 0 ? 'Vehículo' : 'Persona'}`}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 2 }}>
            {tabValue === 0 ? (
              <Grid container spacing={2}>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Patente *"
                    value={formData.patente || ''}
                    onChange={(e) =>
                      setFormData({ ...formData, patente: e.target.value })
                    }
                    required
                  />
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Descripción"
                    value={formData.descripcion || ''}
                    onChange={(e) =>
                      setFormData({ ...formData, descripcion: e.target.value })
                    }
                  />
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Capacidad de Bultos *"
                    type="number"
                    value={formData.capacidad_bultos || 0}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        capacidad_bultos: Number(e.target.value),
                      })
                    }
                    required
                    inputProps={{ min: 0 }}
                  />
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Estado"
                    select
                    value={formData.activo !== undefined ? formData.activo : true}
                    onChange={(e) =>
                      setFormData({ ...formData, activo: e.target.value === 'true' })
                    }
                  >
                    <MenuItem value="true">Activo</MenuItem>
                    <MenuItem value="false">Inactivo</MenuItem>
                  </TextField>
                </Grid>
              </Grid>
            ) : (
              <Grid container spacing={2}>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Nombre *"
                    value={formData.nombre || ''}
                    onChange={(e) =>
                      setFormData({ ...formData, nombre: e.target.value })
                    }
                    required
                  />
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="RUT *"
                    value={formData.rut || ''}
                    onChange={(e) =>
                      setFormData({ ...formData, rut: e.target.value })
                    }
                    required
                  />
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Rol *"
                    select
                    value={formData.rol || 'chofer'}
                    onChange={(e) =>
                      setFormData({ ...formData, rol: e.target.value })
                    }
                    required
                  >
                    <MenuItem value="chofer">Chofer</MenuItem>
                    <MenuItem value="pioneta">Pioneta</MenuItem>
                  </TextField>
                </Grid>
              </Grid>
            )}
          </Box>
        </DialogContent>
        <DialogActions
          sx={{
            flexDirection: { xs: 'column-reverse', sm: 'row' },
            gap: { xs: 1.5, sm: 1 },
            px: { xs: 2, sm: 3 },
            pb: { xs: 2.5, sm: 2 },
            pt: { xs: 1, sm: 0 },
          }}
        >
          <Button
            onClick={() => setOpenDialog(false)}
            fullWidth={isMobile}
            sx={{
              minHeight: { xs: '48px', sm: 'auto' },
              order: { xs: 1, sm: 0 },
              borderRadius: 2,
            }}
          >
            Cancelar
          </Button>
          <Button
            onClick={handleGuardar}
            variant="contained"
            fullWidth={isMobile}
            sx={{
              minHeight: { xs: '48px', sm: 'auto' },
              order: { xs: 0, sm: 1 },
              fontWeight: 600,
              borderRadius: 2,
            }}
          >
            {editingItem ? 'Actualizar' : 'Crear'}
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};


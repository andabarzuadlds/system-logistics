import { useState, useEffect } from 'react';
import {
  Box,
  TextField,
  Button,
  Grid,
  MenuItem,
  Typography,
  Divider,
  IconButton,
  Paper,
  Alert,
  CircularProgress,
} from '@mui/material';
import { Add, Delete, LocationOn, Upload, AutoAwesome } from '@mui/icons-material';
import { useRuta, useCreateRuta, useUpdateRuta, useVehiculos, usePersonasByRol } from '../hooks/useRutas';
import { geocodeAddress } from '../api/geocoding';
import { LoadingSpinner } from './LoadingSpinner';
import { CreateRutaRequest, obtenerPedidos } from '../api/rutas';
import { PUNTO_INICIO_RUTAS } from '../utils/constants';
import { toast } from 'react-toastify';

interface FormularioRutaProps {
  rutaId?: number | null;
  onSuccess: () => void;
  onCancel: () => void;
}

export const FormularioRuta: React.FC<FormularioRutaProps> = ({
  rutaId,
  onSuccess,
  onCancel,
}) => {
  const isEditing = !!rutaId;
  const { data: ruta, isLoading: isLoadingRuta } = useRuta(rutaId ?? null);
  const { data: vehiculos = [] } = useVehiculos({ activo: true });
  const { data: choferes = [] } = usePersonasByRol('chofer');
  const { data: pionetas = [] } = usePersonasByRol('pioneta');

  const createRuta = useCreateRuta();
  const updateRuta = useUpdateRuta();

  const [formData, setFormData] = useState<CreateRutaRequest>({
    patente_asignada: 0,
    chofer_id: 0,
    pioneta_id: undefined,
    fecha_hora_salida: '',
    fecha_hora_llegada_estimada: '',
    estado: 'Planificada',
    observaciones: '',
    puntos_entrega: [],
  });

  const [puntosEntrega, setPuntosEntrega] = useState<
    Array<{
      pedido_id?: number;
      pedidos_ids?: number[];
      cliente_nombre: string;
      direccion: string;
      lat?: number;
      lng?: number;
      bultos: number;
      ventana_horaria_desde?: string;
      ventana_horaria_hasta?: string;
      observaciones?: string;
      estado?: string;
    }>
  >([]);

  const [geocodificando, setGeocodificando] = useState<number | null>(null);
  const [pedidoIds, setPedidoIds] = useState<string>('');
  const [cargandoPedidos, setCargandoPedidos] = useState(false);
  const [geocodificandoAutomatico, setGeocodificandoAutomatico] = useState<Set<number>>(new Set());

  useEffect(() => {
    if (ruta) {
      setFormData({
        patente_asignada: ruta.patente_asignada,
        chofer_id: ruta.chofer_id,
        pioneta_id: ruta.pioneta_id,
        fecha_hora_salida: ruta.fecha_hora_salida
          ? new Date(ruta.fecha_hora_salida).toISOString().slice(0, 16)
          : '',
        fecha_hora_llegada_estimada: ruta.fecha_hora_llegada_estimada
          ? new Date(ruta.fecha_hora_llegada_estimada).toISOString().slice(0, 16)
          : '',
        estado: ruta.estado,
        observaciones: ruta.observaciones || '',
        puntos_entrega: [],
      });
      if (ruta.puntos_entrega) {
        setPuntosEntrega(
          ruta.puntos_entrega.map((p) => ({
            cliente_nombre: p.cliente_nombre,
            direccion: p.direccion,
            lat: p.lat || undefined,
            lng: p.lng || undefined,
            bultos: p.bultos,
            ventana_horaria_desde: p.ventana_horaria_desde || undefined,
            ventana_horaria_hasta: p.ventana_horaria_hasta || undefined,
            observaciones: p.observaciones || undefined,
          }))
        );
      }
    }
  }, [ruta]);

  const handleGeocodificar = async (index: number) => {
    const punto = puntosEntrega[index];
    if (!punto.direccion) {
      toast.error('Por favor ingresa una dirección primero');
      return;
    }

    setGeocodificando(index);
    try {
      const resultados = await geocodeAddress(punto.direccion, {
        countrycodes: 'cl',
        limit: 1,
      });

      if (resultados.length > 0) {
        const nuevoPunto = [...puntosEntrega];
        nuevoPunto[index] = {
          ...nuevoPunto[index],
          lat: parseFloat(resultados[0].lat),
          lng: parseFloat(resultados[0].lon),
        };
        setPuntosEntrega(nuevoPunto);
        toast.success('Dirección geocodificada correctamente');
      } else {
        toast.warning('No se encontraron coordenadas para esta dirección');
      }
    } catch (error) {
      console.error('Error en geocodificación:', error);
      toast.error('Error al geocodificar la dirección');
    } finally {
      setGeocodificando(null);
    }
  };


  const handleCargarPedidos = async () => {
    if (!pedidoIds.trim()) {
      toast.error('Por favor ingresa al menos un ID de pedido');
      return;
    }

    setCargandoPedidos(true);
    try {
      const pedidos = await obtenerPedidos(pedidoIds);
      
      if (pedidos.length === 0) {
        toast.warning('No se encontraron pedidos con los IDs proporcionados');
        setCargandoPedidos(false);
        return;
      }

      // Crear puntos de entrega desde los pedidos
      const nuevosPuntos = pedidos.map((pedido: any) => ({
        pedido_id: pedido.pedido_id,
        pedidos_ids: pedido.pedidos_ids || (pedido.pedido_id ? [pedido.pedido_id] : undefined),
        cliente_nombre: pedido.cliente_nombre,
        direccion: pedido.direccion,
        bultos: pedido.bultos,
        estado: 'Pendiente' as const,
        observaciones: pedido.telefono ? `Tel: ${pedido.telefono}` : undefined,
      }));

      // Agregar a los puntos existentes
      const puntosActualizados = [...puntosEntrega, ...nuevosPuntos];
      setPuntosEntrega(puntosActualizados);
      toast.success(`${pedidos.length} pedido(s) cargado(s) correctamente`);

      // Geocodificar automáticamente todas las direcciones con delay
      nuevosPuntos.forEach((punto, idx) => {
        const indiceReal = puntosEntrega.length + idx;
        setTimeout(async () => {
          if (punto.direccion) {
            setGeocodificandoAutomatico((prev) => new Set(prev).add(indiceReal));
            try {
              const resultados = await geocodeAddress(punto.direccion, {
                countrycodes: 'cl',
                limit: 1,
              });

              if (resultados.length > 0) {
                setPuntosEntrega((prev) => {
                  const actualizados = [...prev];
                  if (actualizados[indiceReal]) {
                    actualizados[indiceReal] = {
                      ...actualizados[indiceReal],
                      lat: parseFloat(resultados[0].lat),
                      lng: parseFloat(resultados[0].lon),
                    };
                  }
                  return actualizados;
                });
              }
            } catch (error) {
              console.error('Error en geocodificación automática:', error);
            } finally {
              setGeocodificandoAutomatico((prev) => {
                const nuevo = new Set(prev);
                nuevo.delete(indiceReal);
                return nuevo;
              });
            }
          }
        }, idx * 800); // 800ms de delay entre cada geocodificación para no saturar Nominatim
      });

      // Limpiar el input
      setPedidoIds('');
    } catch (error: any) {
      console.error('Error al cargar pedidos:', error);
      toast.error(error.response?.data?.message || 'Error al cargar pedidos');
    } finally {
      setCargandoPedidos(false);
    }
  };

  const handleAddPunto = () => {
    setPuntosEntrega([
      ...puntosEntrega,
      {
        cliente_nombre: '',
        direccion: '',
        bultos: 0,
        estado: 'Pendiente',
      },
    ]);
  };

  const handleRemovePunto = (index: number) => {
    setPuntosEntrega(puntosEntrega.filter((_, i) => i !== index));
  };

  const handlePuntoChange = (index: number, field: string, value: any) => {
    const nuevoPunto = [...puntosEntrega];
    nuevoPunto[index] = {
      ...nuevoPunto[index],
      [field]: value,
    };
    setPuntosEntrega(nuevoPunto);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.patente_asignada || !formData.chofer_id) {
      alert('Por favor completa todos los campos requeridos');
      return;
    }

    if (puntosEntrega.length === 0) {
      alert('Debes agregar al menos un punto de entrega');
      return;
    }

    const dataToSubmit: CreateRutaRequest = {
      ...formData,
      puntos_entrega: puntosEntrega,
    };

    try {
      if (isEditing && rutaId) {
        await updateRuta.mutateAsync({ id: rutaId, data: dataToSubmit });
      } else {
        await createRuta.mutateAsync(dataToSubmit);
      }
      onSuccess();
    } catch (error) {
      console.error('Error al guardar ruta:', error);
    }
  };

  if (isLoadingRuta) {
    return <LoadingSpinner />;
  }

  return (
    <Box component="form" onSubmit={handleSubmit} sx={{ mt: 2 }}>
      <Grid container spacing={2}>
        {/* Información básica */}
        <Grid item xs={12}>
          <Typography variant="h6" gutterBottom>
            Información de la Ruta
          </Typography>
          <Divider sx={{ mb: 2 }} />
        </Grid>

        <Grid item xs={12} sm={6}>
          <TextField
            select
            fullWidth
            label="Vehículo *"
            value={formData.patente_asignada}
            onChange={(e) =>
              setFormData({ ...formData, patente_asignada: Number(e.target.value) })
            }
            required
          >
            {vehiculos.map((v) => (
              <MenuItem key={v.id} value={v.id}>
                {v.patente} {v.descripcion && `- ${v.descripcion}`}
              </MenuItem>
            ))}
          </TextField>
        </Grid>

        <Grid item xs={12} sm={6}>
          <TextField
            select
            fullWidth
            label="Chofer *"
            value={formData.chofer_id}
            onChange={(e) =>
              setFormData({ ...formData, chofer_id: Number(e.target.value) })
            }
            required
          >
            {choferes.map((c) => (
              <MenuItem key={c.id} value={c.id}>
                {c.nombre} ({c.rut})
              </MenuItem>
            ))}
          </TextField>
        </Grid>

        <Grid item xs={12} sm={6}>
          <TextField
            select
            fullWidth
            label="Pioneta (Opcional)"
            value={formData.pioneta_id || ''}
            onChange={(e) =>
              setFormData({
                ...formData,
                pioneta_id: e.target.value ? Number(e.target.value) : undefined,
              })
            }
          >
            <MenuItem value="">Sin pioneta</MenuItem>
            {pionetas.map((p) => (
              <MenuItem key={p.id} value={p.id}>
                {p.nombre} ({p.rut})
              </MenuItem>
            ))}
          </TextField>
        </Grid>

        <Grid item xs={12} sm={6}>
          <TextField
            fullWidth
            label="Estado"
            select
            value={formData.estado}
            onChange={(e) =>
              setFormData({
                ...formData,
                estado: e.target.value as any,
              })
            }
          >
            <MenuItem value="Planificada">Planificada</MenuItem>
            <MenuItem value="En ruta">En ruta</MenuItem>
            <MenuItem value="Finalizada">Finalizada</MenuItem>
            <MenuItem value="Cancelada">Cancelada</MenuItem>
          </TextField>
        </Grid>

        <Grid item xs={12} sm={6}>
          <TextField
            fullWidth
            label="Fecha y Hora de Salida"
            type="datetime-local"
            value={formData.fecha_hora_salida}
            onChange={(e) =>
              setFormData({ ...formData, fecha_hora_salida: e.target.value })
            }
            InputLabelProps={{ shrink: true }}
          />
        </Grid>

        <Grid item xs={12} sm={6}>
          <TextField
            fullWidth
            label="Fecha y Hora Llegada Estimada"
            type="datetime-local"
            value={formData.fecha_hora_llegada_estimada}
            onChange={(e) =>
              setFormData({
                ...formData,
                fecha_hora_llegada_estimada: e.target.value,
              })
            }
            InputLabelProps={{ shrink: true }}
          />
        </Grid>

        <Grid item xs={12}>
          <TextField
            fullWidth
            label="Observaciones"
            multiline
            rows={3}
            value={formData.observaciones}
            onChange={(e) =>
              setFormData({ ...formData, observaciones: e.target.value })
            }
          />
        </Grid>

        {/* Puntos de entrega */}
        <Grid item xs={12}>
          <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
            <Typography variant="h6">Puntos de Entrega</Typography>
            <Button
              startIcon={<Add />}
              onClick={handleAddPunto}
              variant="outlined"
              size="small"
            >
              Agregar Punto Manual
            </Button>
          </Box>
          <Alert severity="info" sx={{ mb: 2 }}>
            <Typography variant="body2">
              <strong>Punto de inicio:</strong> Las rutas comenzarán desde el depósito ubicado en{' '}
              {PUNTO_INICIO_RUTAS.lat.toFixed(6)}, {PUNTO_INICIO_RUTAS.lng.toFixed(6)}.
              <br />
              Las direcciones se geocodificarán automáticamente para Chile.
            </Typography>
          </Alert>

          {/* Input para cargar pedidos por IDs */}
          <Paper
            elevation={3}
            sx={{
              p: 3,
              mb: 3,
              background: 'linear-gradient(135deg, #128c7e 0%, #0e6b5f 100%)',
              color: 'white',
              borderRadius: 3,
              border: '1px solid rgba(255, 255, 255, 0.1)',
              boxShadow: '0 8px 24px rgba(18, 140, 126, 0.2)',
            }}
          >
            <Box display="flex" alignItems="center" gap={1.5} mb={1.5}>
              <AutoAwesome sx={{ fontSize: 24, opacity: 0.9 }} />
              <Typography variant="h6" sx={{ fontWeight: 700, fontSize: '1.1rem' }}>
                Cargar Pedidos por IDs
              </Typography>
            </Box>
            <Typography
              variant="body2"
              sx={{
                mb: 2.5,
                opacity: 0.9,
                lineHeight: 1.6,
                fontSize: '0.9rem',
              }}
            >
              Ingresa los IDs de pedidos separados por comas (ej: 1,2,3,4). Se cargarán automáticamente
              con sus direcciones y bultos, y se geocodificarán.
            </Typography>
            <Box
              display="flex"
              gap={1.5}
              sx={{
                flexDirection: { xs: 'column', sm: 'row' },
              }}
            >
              <TextField
                fullWidth
                placeholder="Ej: 1,2,3,4"
                value={pedidoIds}
                onChange={(e) => setPedidoIds(e.target.value)}
                onKeyPress={(e) => {
                  if (e.key === 'Enter' && !cargandoPedidos && pedidoIds.trim()) {
                    handleCargarPedidos();
                  }
                }}
                disabled={cargandoPedidos}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    bgcolor: 'white',
                    borderRadius: 2,
                    fontSize: '1rem',
                    fontWeight: 500,
                    '& fieldset': {
                      borderColor: 'rgba(255, 255, 255, 0.3)',
                      borderWidth: 2,
                    },
                    '&:hover fieldset': {
                      borderColor: 'rgba(255, 255, 255, 0.5)',
                    },
                    '&.Mui-focused fieldset': {
                      borderColor: 'white',
                      borderWidth: 2,
                    },
                    '& input': {
                      py: 1.5,
                      px: 2,
                      color: 'text.primary',
                      '&::placeholder': {
                        color: 'text.secondary',
                        opacity: 0.7,
                      },
                    },
                  },
                  '& .MuiInputLabel-root': {
                    color: 'text.secondary',
                  },
                }}
              />
              <Button
                variant="contained"
                onClick={handleCargarPedidos}
                disabled={cargandoPedidos || !pedidoIds.trim()}
                startIcon={cargandoPedidos ? <CircularProgress size={20} color="inherit" /> : <Upload />}
                sx={{
                  minWidth: { xs: '100%', sm: 140 },
                  py: 1.5,
                  px: 3,
                  bgcolor: 'white',
                  color: 'primary.main',
                  fontWeight: 700,
                  fontSize: '0.95rem',
                  borderRadius: 2,
                  textTransform: 'none',
                  boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
                  transition: 'all 0.3s ease',
                  '&:hover': {
                    bgcolor: 'rgba(255, 255, 255, 0.95)',
                    transform: 'translateY(-2px)',
                    boxShadow: '0 6px 16px rgba(0, 0, 0, 0.2)',
                  },
                  '&:disabled': {
                    bgcolor: 'rgba(255, 255, 255, 0.5)',
                    color: 'rgba(18, 140, 126, 0.5)',
                  },
                  '&:active': {
                    transform: 'translateY(0)',
                  },
                }}
              >
                {cargandoPedidos ? 'Cargando...' : 'Cargar'}
              </Button>
            </Box>
          </Paper>

          <Divider sx={{ mb: 2 }} />
        </Grid>

        {puntosEntrega.length === 0 ? (
          <Grid item xs={12}>
            <Alert severity="info">Agrega al menos un punto de entrega</Alert>
          </Grid>
        ) : (
          puntosEntrega.map((punto, index) => (
            <Grid item xs={12} key={index}>
              <Paper sx={{ p: 2, mb: 2 }}>
                <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                  <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                    Punto {index + 1}
                  </Typography>
                  <IconButton
                    color="error"
                    onClick={() => handleRemovePunto(index)}
                    size="small"
                  >
                    <Delete />
                  </IconButton>
                </Box>

                <Grid container spacing={2}>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="Cliente *"
                      value={punto.cliente_nombre}
                      onChange={(e) =>
                        handlePuntoChange(index, 'cliente_nombre', e.target.value)
                      }
                      required
                    />
                  </Grid>

                  <Grid item xs={12} sm={4}>
                    <TextField
                      fullWidth
                      label="Bultos *"
                      type="number"
                      value={punto.bultos}
                      onChange={(e) =>
                        handlePuntoChange(index, 'bultos', Number(e.target.value))
                      }
                      required
                      inputProps={{ min: 0 }}
                    />
                  </Grid>

                  <Grid item xs={12} sm={4}>
                    <TextField
                      fullWidth
                      label="Estado"
                      select
                      value={punto.estado || 'Pendiente'}
                      onChange={(e) =>
                        handlePuntoChange(index, 'estado', e.target.value)
                      }
                    >
                      <MenuItem value="Pendiente">Pendiente</MenuItem>
                      <MenuItem value="En ruta">En ruta</MenuItem>
                      <MenuItem value="Entregado">Entregado</MenuItem>
                      <MenuItem value="Entregado parcial">Entregado parcial</MenuItem>
                      <MenuItem value="Cliente no recibió">Cliente no recibió</MenuItem>
                      <MenuItem value="Rechazado">Rechazado</MenuItem>
                      <MenuItem value="Reprogramado">Reprogramado</MenuItem>
                    </TextField>
                  </Grid>

                  <Grid item xs={12} sm={8}>
                    <TextField
                      fullWidth
                      label="Dirección *"
                      value={punto.direccion}
                      onChange={(e) =>
                        handlePuntoChange(index, 'direccion', e.target.value)
                      }
                      required
                    />
                  </Grid>

                  <Grid item xs={12} sm={4}>
                    <Button
                      fullWidth
                      variant="outlined"
                      startIcon={<LocationOn />}
                      onClick={() => handleGeocodificar(index)}
                      disabled={geocodificando === index}
                      sx={{ height: '56px' }}
                    >
                      {geocodificando === index ? 'Geocodificando...' : 'Geocodificar'}
                    </Button>
                  </Grid>

                  {geocodificandoAutomatico.has(index) && (
                    <Grid item xs={12}>
                      <Alert severity="info">
                        Geocodificando automáticamente...
                      </Alert>
                    </Grid>
                  )}
                  {punto.lat && punto.lng && !geocodificandoAutomatico.has(index) && (
                    <Grid item xs={12}>
                      <Alert severity="success">
                        Coordenadas: {Number(punto.lat).toFixed(6)}, {Number(punto.lng).toFixed(6)}
                      </Alert>
                    </Grid>
                  )}

                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="Ventana Horaria Desde"
                      type="time"
                      value={punto.ventana_horaria_desde || ''}
                      onChange={(e) =>
                        handlePuntoChange(index, 'ventana_horaria_desde', e.target.value)
                      }
                      InputLabelProps={{ shrink: true }}
                    />
                  </Grid>

                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="Ventana Horaria Hasta"
                      type="time"
                      value={punto.ventana_horaria_hasta || ''}
                      onChange={(e) =>
                        handlePuntoChange(index, 'ventana_horaria_hasta', e.target.value)
                      }
                      InputLabelProps={{ shrink: true }}
                    />
                  </Grid>

                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      label="Observaciones"
                      multiline
                      rows={2}
                      value={punto.observaciones || ''}
                      onChange={(e) =>
                        handlePuntoChange(index, 'observaciones', e.target.value)
                      }
                    />
                  </Grid>
                </Grid>
              </Paper>
            </Grid>
          ))
        )}

        {/* Botones */}
        <Grid item xs={12}>
          <Box display="flex" gap={2} justifyContent="flex-end" mt={2}>
            <Button onClick={onCancel} variant="outlined">
              Cancelar
            </Button>
            <Button
              type="submit"
              variant="contained"
              disabled={createRuta.isPending || updateRuta.isPending}
            >
              {createRuta.isPending || updateRuta.isPending
                ? 'Guardando...'
                : isEditing
                ? 'Actualizar'
                : 'Crear'}
            </Button>
          </Box>
        </Grid>
      </Grid>
    </Box>
  );
};


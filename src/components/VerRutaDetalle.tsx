import { useState } from 'react';
import {
  Box,
  Typography,
  Grid,
  Paper,
  Chip,
  Button,
  Divider,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Alert,
  CircularProgress,
  Select,
  MenuItem,
} from '@mui/material';
import {
  Edit,
  Tune,
  Person,
  DirectionsCar,
} from '@mui/icons-material';
import { useRuta, useOptimizarRuta, useCambiarEstadoRuta } from '../hooks/useRutas';
import { LoadingSpinner } from './LoadingSpinner';
import { MapaRuta } from './MapaRuta';
import { toast } from 'react-toastify';
import { PUNTO_INICIO_RUTAS } from '../utils/constants';
import { calculateDistance } from '../utils/distance';
import { cambiarEstadoPuntoEntrega, type PuntoEntrega } from '../api/rutas';

interface VerRutaDetalleProps {
  rutaId: number;
  onClose: () => void;
}

export const VerRutaDetalle: React.FC<VerRutaDetalleProps> = ({ rutaId, onClose }) => {
  const { data: ruta, isLoading, refetch } = useRuta(rutaId);
  const [optimizando, setOptimizando] = useState(false);
  const optimizarRuta = useOptimizarRuta();
  const cambiarEstado = useCambiarEstadoRuta();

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

  const handleOptimizar = async () => {
    if (!ruta || !ruta.puntos_entrega || ruta.puntos_entrega.length < 2) {
      toast.error('Se necesitan al menos 2 puntos de entrega para optimizar');
      return;
    }

    setOptimizando(true);
    try {
      // Separar puntos con y sin coordenadas
      const puntosConCoordenadas: PuntoEntrega[] = ruta.puntos_entrega.filter(
        (p): p is PuntoEntrega => !!(p.lat && p.lng)
      );
      const puntosSinCoordenadas: PuntoEntrega[] = ruta.puntos_entrega.filter(
        (p): p is PuntoEntrega => !(p.lat && p.lng)
      );

      if (puntosConCoordenadas.length < 2) {
        toast.warning('Se necesitan al menos 2 puntos con coordenadas para optimizar');
        setOptimizando(false);
        return;
      }

      // 1. Encontrar el punto más lejano desde el depósito (será el primero)
      let puntoMasLejano = puntosConCoordenadas[0];
      let distanciaMaxima = calculateDistance(
        PUNTO_INICIO_RUTAS.lat,
        PUNTO_INICIO_RUTAS.lng,
        Number(puntoMasLejano.lat),
        Number(puntoMasLejano.lng)
      );

      puntosConCoordenadas.forEach((punto) => {
        const distancia = calculateDistance(
          PUNTO_INICIO_RUTAS.lat,
          PUNTO_INICIO_RUTAS.lng,
          Number(punto.lat),
          Number(punto.lng)
        );
        if (distancia > distanciaMaxima) {
          distanciaMaxima = distancia;
          puntoMasLejano = punto;
        }
      });

      // 2. Algoritmo Nearest Neighbor: comenzar desde el más lejano
      const ordenOptimizado: number[] = [puntoMasLejano.id];
      const puntosVisitados = new Set<number>([puntoMasLejano.id]);
      let puntoActual = puntoMasLejano;

      // Continuar hasta visitar todos los puntos
      while (puntosVisitados.size < puntosConCoordenadas.length) {
        let puntoMasCercano: PuntoEntrega | null = null;
        let distanciaMinima = Infinity;

        // Encontrar el punto no visitado más cercano al punto actual
        for (const punto of puntosConCoordenadas) {
          if (!puntosVisitados.has(punto.id)) {
            const distancia = calculateDistance(
              Number(puntoActual.lat),
              Number(puntoActual.lng),
              Number(punto.lat),
              Number(punto.lng)
            );
            if (distancia < distanciaMinima) {
              distanciaMinima = distancia;
              puntoMasCercano = punto;
            }
          }
        }

        // Si encontramos un punto cercano, agregarlo al orden
        if (puntoMasCercano) {
          ordenOptimizado.push(puntoMasCercano.id);
          puntosVisitados.add(puntoMasCercano.id);
          puntoActual = puntoMasCercano;
        } else {
          break; // No hay más puntos para visitar
        }
      }

      // 3. Agregar puntos sin coordenadas al final
      const puntosSinCoordenadasIds = puntosSinCoordenadas.map((p) => p.id);
      const ordenFinal = [...ordenOptimizado, ...puntosSinCoordenadasIds];

      // Aplicar orden optimizado
      await optimizarRuta.mutateAsync({
        rutaId,
        puntosOrdenados: ordenFinal,
      });

      toast.success('Ruta optimizada correctamente (comenzando desde el más lejano, luego por proximidad)');
      refetch();
    } catch (error: any) {
      console.error('Error al optimizar:', error);
      toast.error(error.message || 'Error al optimizar la ruta');
    } finally {
      setOptimizando(false);
    }
  };

  const handleCambiarEstado = (nuevoEstado: string) => {
    cambiarEstado.mutate({
      rutaId,
      estado: nuevoEstado as any,
    });
  };

  const handleCambiarEstadoPunto = async (puntoId: number, nuevoEstado: string) => {
    try {
      console.log('Cambiando estado del punto:', puntoId, 'a:', nuevoEstado);
      await cambiarEstadoPuntoEntrega(puntoId, nuevoEstado as any);
      toast.success('Estado del punto de entrega actualizado');
      refetch();
    } catch (error: any) {
      console.error('Error al cambiar estado:', error);
      const errorMessage = 
        error.response?.data?.message || 
        error.response?.data?.errors?.estado?.[0] ||
        error.message || 
        'Error al cambiar estado';
      toast.error(errorMessage);
    }
  };


  if (isLoading) {
    return <LoadingSpinner />;
  }

  if (!ruta) {
    return <Alert severity="error">Ruta no encontrada</Alert>;
  }

  const puntosConCoordenadas = ruta.puntos_entrega?.filter(
    (p) => p.lat != null && p.lng != null && !isNaN(Number(p.lat)) && !isNaN(Number(p.lng))
  ) || [];

  return (
    <Box>
      {/* Header */}
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Box>
          <Typography variant="h5" sx={{ fontWeight: 700 }}>
            Ruta #{ruta.id}
          </Typography>
          <Chip
            label={ruta.estado}
            color={getEstadoColor(ruta.estado) as any}
            sx={{ mt: 1 }}
          />
        </Box>
        <Box display="flex" gap={1}>
          {ruta.puntos_entrega && ruta.puntos_entrega.length >= 2 && (
            <Button
              startIcon={optimizando ? <CircularProgress size={16} /> : <Tune />}
              onClick={handleOptimizar}
              variant="outlined"
              disabled={optimizando}
            >
              Optimizar
            </Button>
          )}
          <Button startIcon={<Edit />} variant="outlined">
            Editar
          </Button>
        </Box>
      </Box>

      <Grid container spacing={3}>
        {/* Información de la ruta */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 2, mb: 2 }}>
            <Typography variant="h6" gutterBottom>
              Información de la Ruta
            </Typography>
            <Divider sx={{ mb: 2 }} />

            <Grid container spacing={2}>
              <Grid item xs={12}>
                <Box display="flex" alignItems="center" gap={1} mb={1}>
                  <DirectionsCar color="action" />
                  <Typography variant="body2" color="text.secondary">
                    Vehículo:
                  </Typography>
                  <Typography variant="body1" sx={{ fontWeight: 600 }}>
                    {ruta.vehiculo?.patente || 'N/A'}
                  </Typography>
                </Box>
              </Grid>

              <Grid item xs={12}>
                <Box display="flex" alignItems="center" gap={1} mb={1}>
                  <Person color="action" />
                  <Typography variant="body2" color="text.secondary">
                    Chofer:
                  </Typography>
                  <Typography variant="body1" sx={{ fontWeight: 600 }}>
                    {ruta.chofer?.nombre || 'N/A'}
                  </Typography>
                </Box>
              </Grid>

              {ruta.pioneta && (
                <Grid item xs={12}>
                  <Box display="flex" alignItems="center" gap={1} mb={1}>
                    <Person color="action" />
                    <Typography variant="body2" color="text.secondary">
                      Pioneta:
                    </Typography>
                    <Typography variant="body1" sx={{ fontWeight: 600 }}>
                      {ruta.pioneta.nombre}
                    </Typography>
                  </Box>
                </Grid>
              )}

              <Grid item xs={12}>
                <Typography variant="body2" color="text.secondary">
                  Fecha Salida:
                </Typography>
                <Typography variant="body1">{formatDate(ruta.fecha_hora_salida)}</Typography>
              </Grid>

              <Grid item xs={12}>
                <Typography variant="body2" color="text.secondary">
                  Llegada Estimada:
                </Typography>
                <Typography variant="body1">
                  {formatDate(ruta.fecha_hora_llegada_estimada)}
                </Typography>
              </Grid>

              {ruta.fecha_hora_llegada_real && (
                <Grid item xs={12}>
                  <Typography variant="body2" color="text.secondary">
                    Llegada Real:
                  </Typography>
                  <Typography variant="body1">
                    {formatDate(ruta.fecha_hora_llegada_real)}
                  </Typography>
                </Grid>
              )}

              <Grid item xs={12}>
                <Typography variant="body2" color="text.secondary">
                  Total Bultos:
                </Typography>
                <Typography variant="h6" color="primary">
                  {ruta.cantidad_bultos_total}
                </Typography>
              </Grid>

              {ruta.observaciones && (
                <Grid item xs={12}>
                  <Typography variant="body2" color="text.secondary">
                    Observaciones:
                  </Typography>
                  <Typography variant="body1">{ruta.observaciones}</Typography>
                </Grid>
              )}
            </Grid>
          </Paper>

          {/* Cambiar estado */}
          <Paper sx={{ p: 2 }}>
            <Typography variant="h6" gutterBottom>
              Cambiar Estado
            </Typography>
            <Divider sx={{ mb: 2 }} />
            <Box display="flex" gap={1} flexWrap="wrap">
              {['Planificada', 'En ruta', 'Finalizada', 'Cancelada'].map((estado) => (
                <Button
                  key={estado}
                  variant={ruta.estado === estado ? 'contained' : 'outlined'}
                  onClick={() => handleCambiarEstado(estado)}
                  size="small"
                >
                  {estado}
                </Button>
              ))}
            </Box>
          </Paper>
        </Grid>

        {/* Mapa */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 2, height: '100%' }}>
            <Typography variant="h6" gutterBottom>
              Mapa de la Ruta
            </Typography>
            <Divider sx={{ mb: 2 }} />
            {puntosConCoordenadas.length > 0 ? (
              <MapaRuta puntos={ruta.puntos_entrega || []} />
            ) : (
              <Alert severity="warning">
                No hay puntos con coordenadas para mostrar en el mapa
              </Alert>
            )}
          </Paper>
        </Grid>

        {/* Lista de puntos de entrega */}
        <Grid item xs={12}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="h6" gutterBottom>
              Puntos de Entrega ({ruta.puntos_entrega?.length || 0})
            </Typography>
            <Divider sx={{ mb: 2 }} />

            {!ruta.puntos_entrega || ruta.puntos_entrega.length === 0 ? (
              <Alert severity="info">No hay puntos de entrega</Alert>
            ) : (
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 700 }}>Orden</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Cliente</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Dirección</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Bultos</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Ventana Horaria</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Estado</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Coordenadas</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {ruta.puntos_entrega.map((punto) => (
                      <TableRow key={punto.id} hover>
                        <TableCell>
                          <Typography variant="h6" color="primary">
                            {punto.orden}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2" sx={{ fontWeight: 600 }}>
                            {punto.cliente_nombre}
                          </Typography>
                          {punto.pedidos_ids && punto.pedidos_ids.length > 0 && (
                            <Typography variant="caption" color="text.secondary">
                              Pedidos: {punto.pedidos_ids.map(id => `#${id}`).join(', ')}
                            </Typography>
                          )}
                          {!punto.pedidos_ids && punto.pedido_id && (
                            <Typography variant="caption" color="text.secondary">
                              Pedido: #{punto.pedido_id}
                            </Typography>
                          )}
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2">{punto.direccion}</Typography>
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2">{punto.bultos}</Typography>
                        </TableCell>
                        <TableCell>
                          {punto.ventana_horaria_desde && punto.ventana_horaria_hasta ? (
                            <Typography variant="body2">
                              {punto.ventana_horaria_desde} - {punto.ventana_horaria_hasta}
                            </Typography>
                          ) : (
                            <Typography variant="body2" color="text.secondary">
                              Sin restricción
                            </Typography>
                          )}
                        </TableCell>
                        <TableCell>
                          <Select
                            value={punto.estado}
                            onChange={(e) => handleCambiarEstadoPunto(punto.id, e.target.value)}
                            size="small"
                            sx={{ minWidth: 150 }}
                          >
                            <MenuItem value="Pendiente">Pendiente</MenuItem>
                            <MenuItem value="En ruta">En ruta</MenuItem>
                            <MenuItem value="Entregado">Entregado</MenuItem>
                            <MenuItem value="Entregado parcial">Entregado parcial</MenuItem>
                            <MenuItem value="Cliente no recibió">Cliente no recibió</MenuItem>
                            <MenuItem value="Rechazado">Rechazado</MenuItem>
                            <MenuItem value="Reprogramado">Reprogramado</MenuItem>
                          </Select>
                        </TableCell>
                        <TableCell>
                          {punto.lat && punto.lng ? (
                            <Typography variant="caption">
                              {Number(punto.lat).toFixed(6)}, {Number(punto.lng).toFixed(6)}
                            </Typography>
                          ) : (
                            <Typography variant="caption" color="text.secondary">
                              Sin coordenadas
                            </Typography>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            )}
          </Paper>
        </Grid>
      </Grid>

      <Box display="flex" justifyContent="flex-end" mt={3}>
        <Button onClick={onClose} variant="contained">
          Cerrar
        </Button>
      </Box>
    </Box>
  );
};


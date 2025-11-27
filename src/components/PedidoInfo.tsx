import {
  Card,
  CardContent,
  Typography,
  Box,
  Chip,
  Grid,
} from '@mui/material';
import {
  Person,
  LocationOn,
  Map,
  CheckCircle,
  Cancel,
  Inventory,
} from '@mui/icons-material';
import { Pedido } from '../api/pedidos';

interface PedidoInfoProps {
  pedido: Pedido;
}

export const PedidoInfo: React.FC<PedidoInfoProps> = ({ pedido }) => {
  const getEstadoColor = (estado: string | number | undefined) => {
    if (!estado) return 'default';

    const estadoStr = String(estado).toLowerCase();

    // Manejar estados numéricos comunes de PrestaShop
    if (typeof estado === 'number' || !isNaN(Number(estado))) {
      const estadoNum = Number(estado);
      // Estados comunes de PrestaShop
      if (estadoNum === 5) {
        return 'success'; // Entregado/Completado (5 = checklist completo)
      }
      if (estadoNum >= 3 && estadoNum < 9) {
        return 'warning'; // En proceso
      }
      if (estadoNum < 3) {
        return 'info'; // Pendiente
      }
    }

    switch (estadoStr) {
      case 'completado':
      case 'entregado':
      case '5':
        return 'success';
      case 'en_proceso':
      case 'en camino':
        return 'warning';
      case 'pendiente':
        return 'info';
      default:
        return 'default';
    }
  };

  return (
    <Card sx={{ mb: 3 }}>
      <CardContent>
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
          <Typography variant="h5" component="h2">
            Pedido #{pedido.id}
          </Typography>
          <Chip
            label={String(pedido.estado || 'Sin estado')}
            color={getEstadoColor(pedido.estado) as any}
            size="small"
          />
        </Box>

        <Grid container spacing={2}>
          <Grid item xs={12} md={6}>
            <Box display="flex" alignItems="center" mb={1}>
              <Person sx={{ mr: 1, color: 'text.secondary' }} />
              <Typography variant="body1">
                <strong>Cliente:</strong> {pedido.cliente.nombre}
              </Typography>
            </Box>
            {pedido.cliente.email && (
              <Box display="flex" alignItems="center" mb={1}>
                <Typography variant="body2" color="text.secondary">
                  {pedido.cliente.email}
                </Typography>
              </Box>
            )}
            {pedido.cliente.telefono && (
              <Box display="flex" alignItems="center" mb={1}>
                <Typography variant="body2" color="text.secondary">
                  {pedido.cliente.telefono}
                </Typography>
              </Box>
            )}
          </Grid>

          <Grid item xs={12} md={6}>
            <Box display="flex" alignItems="flex-start" mb={1}>
              <LocationOn sx={{ mr: 1, color: 'text.secondary', mt: 0.5 }} />
              <Box>
                <Typography variant="body1">
                  <strong>Dirección:</strong>
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {pedido.direccion || 'No especificada'}
                </Typography>
                {pedido.comuna && (
                  <Typography variant="body2" color="text.secondary">
                    <strong>Comuna:</strong> {pedido.comuna}
                  </Typography>
                )}
                {pedido.codigo_postal && (
                  <Typography variant="body2" color="text.secondary">
                    <strong>Código Postal:</strong> {pedido.codigo_postal}
                  </Typography>
                )}
              </Box>
            </Box>
            {pedido.region && (
              <Box display="flex" alignItems="center" mb={1}>
                <Map sx={{ mr: 1, color: 'text.secondary' }} />
                <Typography variant="body2">
                  <strong>Región:</strong> {pedido.region}
                </Typography>
              </Box>
            )}
            {pedido.telefono && (
              <Box display="flex" alignItems="center" mb={1}>
                <Typography variant="body2" color="text.secondary">
                  <strong>Teléfono:</strong> {pedido.telefono}
                </Typography>
              </Box>
            )}
          </Grid>

          <Grid item xs={12}>
            <Box display="flex" alignItems="center" gap={2} flexWrap="wrap">
              <Box display="flex" alignItems="center">
                {pedido.con_sustrato ? (
                  <CheckCircle color="success" sx={{ mr: 1 }} />
                ) : (
                  <Cancel color="error" sx={{ mr: 1 }} />
                )}
                <Typography variant="body2">
                  {pedido.con_sustrato ? 'Con sustrato' : 'Sin sustrato'}
                </Typography>
              </Box>
              <Box display="flex" alignItems="center">
                <Inventory sx={{ mr: 1, color: 'text.secondary' }} />
                <Typography variant="body2">
                  <strong>Bultos:</strong> {pedido.cantidad_bultos}
                </Typography>
              </Box>
            </Box>
          </Grid>
        </Grid>
      </CardContent>
    </Card>
  );
};


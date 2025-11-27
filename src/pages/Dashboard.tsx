import { useState } from 'react';
import {
  Container,
  Typography,
  Box,
  Grid,
  Card,
  CardContent,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  IconButton,
  Button,
  Tabs,
  Tab,
  Alert,
  Avatar,
} from '@mui/material';
import {
  ArrowBack,
  LocalShipping,
  Inventory,
  PhotoCamera,
  Edit,
  TrendingUp,
  CalendarToday,
  Refresh,
  Visibility,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { usePedidosFinalizados } from '../hooks/usePedidosFinalizados';
import { LoadingSpinner } from '../components/LoadingSpinner';


export const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const [tabValue, setTabValue] = useState(0);

  // Obtener todos los pedidos finalizados
  const {
    pedidos: todosLosPedidos,
    estadisticas: estadisticasGenerales,
    isLoading: isLoadingTodos,
    refetch: refetchTodos,
  } = usePedidosFinalizados({ limit: 100 });

  // Obtener pedidos del día
  const {
    pedidos: pedidosHoy,
    estadisticas: estadisticasHoy,
    isLoading: isLoadingHoy,
    refetch: refetchHoy,
  } = usePedidosFinalizados({ soloHoy: true, limit: 100 });

  const handleTabChange = (_event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  const handleVerPedido = (pedidoId: number) => {
    navigate(`/buscar-pedido?id=${pedidoId}`);
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('es-CL', {
      style: 'currency',
      currency: 'CLP',
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    try {
      const date = new Date(dateString);
      const day = date.getDate();
      const month = date.toLocaleDateString('es-ES', { month: 'long' });
      const year = date.getFullYear();
      const hours = date.getHours().toString().padStart(2, '0');
      const minutes = date.getMinutes().toString().padStart(2, '0');
      return `${day} de ${month}, ${year} a las ${hours}:${minutes}`;
    } catch {
      return dateString;
    }
  };

  const pedidosAMostrar = tabValue === 0 ? pedidosHoy : todosLosPedidos;
  const estadisticasAMostrar = tabValue === 0 ? estadisticasHoy : estadisticasGenerales;
  const isLoading = tabValue === 0 ? isLoadingHoy : isLoadingTodos;
  const refetch = tabValue === 0 ? refetchHoy : refetchTodos;

  return (
    <Container maxWidth="xl" sx={{ py: { xs: 2, sm: 3 }, px: { xs: 1, sm: 3 } }}>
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
          Dashboard de Pedidos
        </Typography>
        <Button
          startIcon={<Refresh />}
          onClick={() => refetch()}
          variant="outlined"
          size="large"
          sx={{ minHeight: '48px' }}
        >
          Actualizar
        </Button>
      </Box>

      {/* Tarjetas de Estadísticas */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card
            sx={{
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              color: 'white',
              height: '100%',
            }}
          >
            <CardContent>
              <Box display="flex" alignItems="center" justifyContent="space-between">
                <Box>
                  <Typography variant="h6" gutterBottom sx={{ opacity: 0.9 }}>
                    {tabValue === 0 ? 'Pedidos Hoy' : 'Total Pedidos'}
                  </Typography>
                  <Typography variant="h3" sx={{ fontWeight: 700 }}>
                    {estadisticasAMostrar?.total_pedidos || 0}
                  </Typography>
                </Box>
                <Avatar
                  sx={{
                    bgcolor: 'rgba(255, 255, 255, 0.2)',
                    width: 64,
                    height: 64,
                  }}
                >
                  <LocalShipping sx={{ fontSize: 32 }} />
                </Avatar>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card
            sx={{
              background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
              color: 'white',
              height: '100%',
            }}
          >
            <CardContent>
              <Box display="flex" alignItems="center" justifyContent="space-between">
                <Box>
                  <Typography variant="h6" gutterBottom sx={{ opacity: 0.9 }}>
                    Total Bultos
                  </Typography>
                  <Typography variant="h3" sx={{ fontWeight: 700 }}>
                    {estadisticasAMostrar?.total_bultos || 0}
                  </Typography>
                </Box>
                <Avatar
                  sx={{
                    bgcolor: 'rgba(255, 255, 255, 0.2)',
                    width: 64,
                    height: 64,
                  }}
                >
                  <Inventory sx={{ fontSize: 32 }} />
                </Avatar>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card
            sx={{
              background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
              color: 'white',
              height: '100%',
            }}
          >
            <CardContent>
              <Box display="flex" alignItems="center" justifyContent="space-between">
                <Box>
                  <Typography variant="h6" gutterBottom sx={{ opacity: 0.9 }}>
                    Total Fotos
                  </Typography>
                  <Typography variant="h3" sx={{ fontWeight: 700 }}>
                    {estadisticasAMostrar?.total_fotos || 0}
                  </Typography>
                </Box>
                <Avatar
                  sx={{
                    bgcolor: 'rgba(255, 255, 255, 0.2)',
                    width: 64,
                    height: 64,
                  }}
                >
                  <PhotoCamera sx={{ fontSize: 32 }} />
                </Avatar>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card
            sx={{
              background: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
              color: 'white',
              height: '100%',
            }}
          >
            <CardContent>
              <Box display="flex" alignItems="center" justifyContent="space-between">
                <Box>
                  <Typography variant="h6" gutterBottom sx={{ opacity: 0.9 }}>
                    Total Ingresos
                  </Typography>
                  <Typography variant="h5" sx={{ fontWeight: 700 }}>
                    {formatCurrency(estadisticasAMostrar?.total_ingresos || 0)}
                  </Typography>
                </Box>
                <Avatar
                  sx={{
                    bgcolor: 'rgba(255, 255, 255, 0.2)',
                    width: 64,
                    height: 64,
                  }}
                >
                  <TrendingUp sx={{ fontSize: 32 }} />
                </Avatar>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Estadísticas Adicionales */}
      <Grid container spacing={2} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={4}>
          <Paper sx={{ p: 2, textAlign: 'center' }}>
            <Typography variant="body2" color="text.secondary" gutterBottom>
              Con Firma Registrada
            </Typography>
            <Typography variant="h4" color="primary" sx={{ fontWeight: 700 }}>
              {estadisticasAMostrar?.total_con_firma || 0}
            </Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={6} md={4}>
          <Paper sx={{ p: 2, textAlign: 'center' }}>
            <Typography variant="body2" color="text.secondary" gutterBottom>
              Promedio Bultos/Pedido
            </Typography>
            <Typography variant="h4" color="primary" sx={{ fontWeight: 700 }}>
              {estadisticasAMostrar?.total_pedidos
                ? (
                    (estadisticasAMostrar.total_bultos || 0) /
                    estadisticasAMostrar.total_pedidos
                  ).toFixed(1)
                : '0.0'}
            </Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={6} md={4}>
          <Paper sx={{ p: 2, textAlign: 'center' }}>
            <Typography variant="body2" color="text.secondary" gutterBottom>
              Promedio Fotos/Pedido
            </Typography>
            <Typography variant="h4" color="primary" sx={{ fontWeight: 700 }}>
              {estadisticasAMostrar?.total_pedidos
                ? (
                    (estadisticasAMostrar.total_fotos || 0) /
                    estadisticasAMostrar.total_pedidos
                  ).toFixed(1)
                : '0.0'}
            </Typography>
          </Paper>
        </Grid>
      </Grid>

      {/* Tabs para filtrar pedidos */}
      <Paper sx={{ mb: 3 }}>
        <Tabs
          value={tabValue}
          onChange={handleTabChange}
          aria-label="filtros de pedidos"
          sx={{ borderBottom: 1, borderColor: 'divider' }}
        >
          <Tab
            icon={<CalendarToday />}
            iconPosition="start"
            label="Pedidos del Día"
            sx={{ minHeight: 72 }}
          />
          <Tab
            icon={<LocalShipping />}
            iconPosition="start"
            label="Todos los Pedidos"
            sx={{ minHeight: 72 }}
          />
        </Tabs>
      </Paper>

      {/* Tabla de Pedidos */}
      {isLoading ? (
        <LoadingSpinner />
      ) : (
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell sx={{ fontWeight: 700 }}>ID Pedido</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Cliente</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Dirección</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Estado</TableCell>
                <TableCell sx={{ fontWeight: 700 }} align="right">
                  Total
                </TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Bultos</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Fotos</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Firma</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Fecha Finalización</TableCell>
                <TableCell sx={{ fontWeight: 700 }} align="center">
                  Acciones
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {pedidosAMostrar.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={10} align="center" sx={{ py: 4 }}>
                    <Alert severity="info">
                      No hay pedidos finalizados para mostrar
                    </Alert>
                  </TableCell>
                </TableRow>
              ) : (
                pedidosAMostrar.map((pedido) => (
                  <TableRow key={pedido.id} hover>
                    <TableCell>
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>
                        #{pedido.id}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">
                        {pedido.cliente.nombre}
                      </Typography>
                      {pedido.cliente.email && (
                        <Typography variant="caption" color="text.secondary">
                          {pedido.cliente.email}
                        </Typography>
                      )}
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">{pedido.direccion}</Typography>
                      {(pedido.ciudad || pedido.region) && (
                        <Typography variant="caption" color="text.secondary">
                          {[pedido.ciudad, pedido.region].filter(Boolean).join(', ')}
                        </Typography>
                      )}
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={pedido.estado}
                        color="success"
                        size="small"
                        sx={{ fontWeight: 600 }}
                      />
                    </TableCell>
                    <TableCell align="right">
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>
                        {formatCurrency(pedido.total)}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Box display="flex" alignItems="center" gap={0.5}>
                        <Inventory fontSize="small" color="action" />
                        <Typography variant="body2">
                          {pedido.estadisticas.bultos}
                        </Typography>
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Box display="flex" alignItems="center" gap={0.5}>
                        <PhotoCamera fontSize="small" color="action" />
                        <Typography variant="body2">
                          {pedido.estadisticas.fotos}
                        </Typography>
                      </Box>
                    </TableCell>
                    <TableCell>
                      {pedido.estadisticas.tiene_firma ? (
                        <Chip
                          icon={<Edit />}
                          label="Sí"
                          color="success"
                          size="small"
                        />
                      ) : (
                        <Chip label="No" color="default" size="small" />
                      )}
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">
                        {formatDate(pedido.fecha_finalizacion)}
                      </Typography>
                    </TableCell>
                    <TableCell align="center">
                      <IconButton
                        color="primary"
                        onClick={() => handleVerPedido(pedido.id)}
                        size="small"
                        title="Ver detalles"
                      >
                        <Visibility />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </Container>
  );
};


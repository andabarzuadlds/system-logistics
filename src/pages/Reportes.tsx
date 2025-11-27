import { useState } from 'react';
import {
  Container,
  Typography,
  Box,
  Paper,
  Grid,
  Card,
  CardContent,
  Button,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Chip,
  Alert,
} from '@mui/material';
import {
  ArrowBack,
  TrendingUp,
  TrendingDown,
  People,
  LocationOn,
  BarChart,
  ShowChart,
  Refresh,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useReportes } from '../hooks/useReportes';
import { LoadingSpinner } from '../components/LoadingSpinner';
import {
  LineChart,
  Line,
  BarChart as RechartsBarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';

export const Reportes: React.FC = () => {
  const navigate = useNavigate();
  const [periodo, setPeriodo] = useState<'semana' | 'mes' | 'año'>('mes');

  const { reportes, isLoading, error, refetch } = useReportes({ periodo });

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('es-CL', {
      style: 'currency',
      currency: 'CLP',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('es-ES', { day: '2-digit', month: 'short' });
    } catch {
      return dateString;
    }
  };

  if (isLoading) {
    return <LoadingSpinner />;
  }

  if (error) {
    return (
      <Container maxWidth="xl" sx={{ py: 4 }}>
        <Alert severity="error">Error al cargar los reportes. Por favor, intenta nuevamente.</Alert>
      </Container>
    );
  }

  const rendimiento = reportes?.rendimiento;
  const tendencias = reportes?.tendencias_diarias || [];
  const topClientes = reportes?.top_clientes || [];
  const topRegiones = reportes?.top_regiones || [];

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
          Reportes y Análisis
        </Typography>
        <FormControl sx={{ minWidth: 150 }}>
          <InputLabel>Período</InputLabel>
          <Select
            value={periodo}
            label="Período"
            onChange={(e) => setPeriodo(e.target.value as 'semana' | 'mes' | 'año')}
          >
            <MenuItem value="semana">Semana</MenuItem>
            <MenuItem value="mes">Mes</MenuItem>
            <MenuItem value="año">Año</MenuItem>
          </Select>
        </FormControl>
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

      {/* Análisis de Rendimiento */}
      {rendimiento && (
        <Grid container spacing={3} sx={{ mb: 4 }}>
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Box display="flex" alignItems="center" mb={2}>
                  <TrendingUp sx={{ mr: 1, color: 'primary.main' }} />
                  <Typography variant="h6" sx={{ fontWeight: 600 }}>
                    Pedidos
                  </Typography>
                </Box>
                <Typography variant="h3" sx={{ fontWeight: 700, mb: 1 }}>
                  {rendimiento.periodo_actual.total_pedidos}
                </Typography>
                <Box display="flex" alignItems="center" gap={1}>
                  {rendimiento.variacion_pedidos >= 0 ? (
                    <TrendingUp color="success" />
                  ) : (
                    <TrendingDown color="error" />
                  )}
                  <Chip
                    label={`${rendimiento.variacion_pedidos >= 0 ? '+' : ''}${rendimiento.variacion_pedidos.toFixed(1)}%`}
                    color={rendimiento.variacion_pedidos >= 0 ? 'success' : 'error'}
                    size="small"
                  />
                  <Typography variant="body2" color="text.secondary">
                    vs período anterior
                  </Typography>
                </Box>
                <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
                  Período anterior: {rendimiento.periodo_anterior.total_pedidos} pedidos
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Box display="flex" alignItems="center" mb={2}>
                  <BarChart sx={{ mr: 1, color: 'primary.main' }} />
                  <Typography variant="h6" sx={{ fontWeight: 600 }}>
                    Ingresos
                  </Typography>
                </Box>
                <Typography variant="h4" sx={{ fontWeight: 700, mb: 1 }}>
                  {formatCurrency(rendimiento.periodo_actual.total_ingresos)}
                </Typography>
                <Box display="flex" alignItems="center" gap={1}>
                  {rendimiento.variacion_ingresos >= 0 ? (
                    <TrendingUp color="success" />
                  ) : (
                    <TrendingDown color="error" />
                  )}
                  <Chip
                    label={`${rendimiento.variacion_ingresos >= 0 ? '+' : ''}${rendimiento.variacion_ingresos.toFixed(1)}%`}
                    color={rendimiento.variacion_ingresos >= 0 ? 'success' : 'error'}
                    size="small"
                  />
                  <Typography variant="body2" color="text.secondary">
                    vs período anterior
                  </Typography>
                </Box>
                <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
                  Período anterior: {formatCurrency(rendimiento.periodo_anterior.total_ingresos)}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      )}

      {/* Gráfico de Tendencias Diarias */}
      <Paper sx={{ p: { xs: 2, sm: 3 }, mb: 3 }}>
        <Box display="flex" alignItems="center" mb={3}>
          <ShowChart sx={{ fontSize: 32, mr: 2, color: 'primary.main' }} />
          <Typography variant="h5" component="h2" sx={{ fontWeight: 600 }}>
            Tendencias Diarias
          </Typography>
        </Box>
        {tendencias.length > 0 ? (
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={tendencias}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis
                dataKey="fecha"
                tickFormatter={formatDate}
                style={{ fontSize: '0.75rem' }}
              />
              <YAxis yAxisId="left" style={{ fontSize: '0.75rem' }} />
              <YAxis yAxisId="right" orientation="right" style={{ fontSize: '0.75rem' }} />
              <Tooltip
                formatter={(value: number, name: string) => {
                  if (name === 'total_ingresos') {
                    return formatCurrency(value);
                  }
                  return value;
                }}
                labelFormatter={(label) => formatDate(label)}
              />
              <Legend />
              <Line
                yAxisId="left"
                type="monotone"
                dataKey="total_pedidos"
                stroke="#2563eb"
                strokeWidth={2}
                name="Pedidos"
                dot={{ r: 4 }}
              />
              <Line
                yAxisId="right"
                type="monotone"
                dataKey="total_ingresos"
                stroke="#10b981"
                strokeWidth={2}
                name="Ingresos"
                dot={{ r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <Alert severity="info">No hay datos disponibles para el período seleccionado</Alert>
        )}
      </Paper>

      <Grid container spacing={3}>
        {/* Top Clientes */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: { xs: 2, sm: 3 } }}>
            <Box display="flex" alignItems="center" mb={3}>
              <People sx={{ fontSize: 32, mr: 2, color: 'primary.main' }} />
              <Typography variant="h5" component="h2" sx={{ fontWeight: 600 }}>
                Top 10 Clientes
              </Typography>
            </Box>
            {topClientes.length > 0 ? (
              <ResponsiveContainer width="100%" height={400}>
                <RechartsBarChart
                  data={topClientes}
                  layout="vertical"
                  margin={{ top: 5, right: 30, left: 100, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis type="number" style={{ fontSize: '0.75rem' }} />
                  <YAxis
                    type="category"
                    dataKey="nombre_cliente"
                    width={90}
                    style={{ fontSize: '0.75rem' }}
                  />
                  <Tooltip
                    formatter={(value: number) => value}
                    labelFormatter={(label) => `Cliente: ${label}`}
                  />
                  <Legend />
                  <Bar dataKey="total_pedidos" fill="#2563eb" name="Pedidos" />
                </RechartsBarChart>
              </ResponsiveContainer>
            ) : (
              <Alert severity="info">No hay datos de clientes disponibles</Alert>
            )}
          </Paper>
        </Grid>

        {/* Top Regiones */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: { xs: 2, sm: 3 } }}>
            <Box display="flex" alignItems="center" mb={3}>
              <LocationOn sx={{ fontSize: 32, mr: 2, color: 'primary.main' }} />
              <Typography variant="h5" component="h2" sx={{ fontWeight: 600 }}>
                Top 10 Regiones
              </Typography>
            </Box>
            {topRegiones.length > 0 ? (
              <ResponsiveContainer width="100%" height={400}>
                <RechartsBarChart
                  data={topRegiones}
                  layout="vertical"
                  margin={{ top: 5, right: 30, left: 100, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis type="number" style={{ fontSize: '0.75rem' }} />
                  <YAxis
                    type="category"
                    dataKey="region"
                    width={90}
                    style={{ fontSize: '0.75rem' }}
                  />
                  <Tooltip
                    formatter={(value: number) => value}
                    labelFormatter={(label) => `Región: ${label}`}
                  />
                  <Legend />
                  <Bar dataKey="total_pedidos" fill="#10b981" name="Pedidos" />
                </RechartsBarChart>
              </ResponsiveContainer>
            ) : (
              <Alert severity="info">No hay datos de regiones disponibles</Alert>
            )}
          </Paper>
        </Grid>
      </Grid>

      {/* Tabla de Top Clientes con Ingresos */}
      {topClientes.length > 0 && (
        <Paper sx={{ p: { xs: 2, sm: 3 }, mt: 3 }}>
          <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
            Detalle de Top Clientes
          </Typography>
          <Grid container spacing={2}>
            {topClientes.slice(0, 5).map((cliente, index) => (
              <Grid item xs={12} sm={6} md={4} key={cliente.id_customer}>
                <Card variant="outlined">
                  <CardContent>
                    <Box display="flex" alignItems="center" mb={1}>
                      <Typography
                        variant="h6"
                        sx={{
                          fontWeight: 700,
                          color: 'primary.main',
                          mr: 1,
                        }}
                      >
                        #{index + 1}
                      </Typography>
                      <Typography variant="body1" sx={{ fontWeight: 600 }}>
                        {cliente.nombre_cliente || 'Cliente sin nombre'}
                      </Typography>
                    </Box>
                    <Typography variant="body2" color="text.secondary" gutterBottom>
                      {cliente.total_pedidos} pedido(s)
                    </Typography>
                    <Typography variant="h6" sx={{ fontWeight: 600, color: 'success.main' }}>
                      {formatCurrency(cliente.total_ingresos)}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Paper>
      )}
    </Container>
  );
};


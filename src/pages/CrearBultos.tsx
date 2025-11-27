import { useState } from 'react';
import {
  Container,
  TextField,
  Button,
  Typography,
  Box,
  Paper,
  Alert,
  Grid,
} from '@mui/material';
import {
  ArrowBack,
  Add,
} from '@mui/icons-material';
import { useNavigate, useParams } from 'react-router-dom';
import { useCrearBultos } from '../hooks/usePedido';
import { BultoCard } from '../components/BultoCard';
import { LoadingSpinner } from '../components/LoadingSpinner';

export const CrearBultos: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const pedidoId = id ? parseInt(id) : null;
  const navigate = useNavigate();
  const [cantidad, setCantidad] = useState<string>('1');
  const [bultosCreados, setBultosCreados] = useState<any[]>([]);
  const crearBultosMutation = useCrearBultos(pedidoId!);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pedidoId) return;

    const cantidadNum = parseInt(cantidad);
    if (isNaN(cantidadNum) || cantidadNum <= 0) {
      return;
    }

    try {
      const response = await crearBultosMutation.mutateAsync({
        cantidad: cantidadNum,
      });
      setBultosCreados(response.bultos);
    } catch (error) {
      // Error manejado por el hook
    }
  };

  const handleVerEtiqueta = (bulto: any) => {
    // Generar URL para descargar etiqueta PDF/ZPL
    const url = `https://api.dlds.cl/pedidos/${pedidoId}/bultos/${bulto.id}/etiqueta`;
    window.open(url, '_blank');
  };

  const handleImprimir = (bulto: any) => {
    // Lógica para imprimir etiqueta
    const url = `https://api.dlds.cl/pedidos/${pedidoId}/bultos/${bulto.id}/imprimir`;
    window.open(url, '_blank');
  };

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Box display="flex" alignItems="center" mb={3}>
        <Button
          startIcon={<ArrowBack />}
          onClick={() => navigate(`/buscar-pedido`)}
          sx={{ mr: 2 }}
        >
          Volver
        </Button>
        <Typography variant="h4" component="h1">
          Generar Bultos
        </Typography>
      </Box>

      {bultosCreados.length === 0 ? (
        <Paper sx={{ p: 3 }}>
          <Typography variant="h6" gutterBottom>
            Crear Nuevos Bultos
          </Typography>
          <form onSubmit={handleSubmit}>
            <Box display="flex" gap={2} alignItems="flex-end">
              <TextField
                label="Cantidad de Bultos"
                type="number"
                value={cantidad}
                onChange={(e) => setCantidad(e.target.value)}
                inputProps={{ min: 1, max: 100 }}
                required
                sx={{ flexGrow: 1 }}
              />
              <Button
                type="submit"
                variant="contained"
                startIcon={<Add />}
                disabled={crearBultosMutation.isPending}
              >
                {crearBultosMutation.isPending ? 'Creando...' : 'Generar Bultos'}
              </Button>
            </Box>
          </form>
        </Paper>
      ) : (
        <>
          <Alert severity="success" sx={{ mb: 3 }}>
            Se han creado {bultosCreados.length} bulto(s) correctamente.
          </Alert>

          <Grid container spacing={2}>
            {bultosCreados.map((bulto) => (
              <Grid item xs={12} sm={6} md={4} key={bulto.id}>
                <BultoCard
                  bulto={bulto}
                  totalBultos={bultosCreados.length}
                  onVerEtiqueta={handleVerEtiqueta}
                  onImprimir={handleImprimir}
                />
              </Grid>
            ))}
          </Grid>

          <Box mt={3} display="flex" justifyContent="center">
            <Button
              variant="outlined"
              onClick={() => {
                setBultosCreados([]);
                navigate(`/pedidos/${pedidoId}/bultos`);
              }}
            >
              Ver Todos los Bultos
            </Button>
          </Box>
        </>
      )}

      {crearBultosMutation.isPending && <LoadingSpinner />}
    </Container>
  );
};


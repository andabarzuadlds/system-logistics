import {
  Container,
  Typography,
  Box,
  Grid,
  Button,
} from '@mui/material';
import {
  ArrowBack,
} from '@mui/icons-material';
import { useNavigate, useParams } from 'react-router-dom';
import { useBultos } from '../hooks/useBultos';
import { BultoCard } from '../components/BultoCard';
import { LoadingSpinner } from '../components/LoadingSpinner';

export const VerBultos: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const pedidoId = id ? parseInt(id) : null;
  const navigate = useNavigate();
  const { bultos, isLoading } = useBultos(pedidoId);

  const handleVerEtiqueta = (bulto: any) => {
    const url = `https://api.dlds.cl/pedidos/${pedidoId}/bultos/${bulto.id}/etiqueta`;
    window.open(url, '_blank');
  };

  const handleImprimir = (bulto: any) => {
    const url = `https://api.dlds.cl/pedidos/${pedidoId}/bultos/${bulto.id}/imprimir`;
    window.open(url, '_blank');
  };

  if (isLoading) {
    return <LoadingSpinner fullScreen />;
  }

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
          Listado de Bultos
        </Typography>
      </Box>

      {bultos.length === 0 ? (
        <Box textAlign="center" py={8}>
          <Typography variant="h6" color="text.secondary" gutterBottom>
            No hay bultos registrados
          </Typography>
          <Button
            variant="contained"
            onClick={() => navigate(`/pedidos/${pedidoId}/bultos/crear`)}
            sx={{ mt: 2 }}
          >
            Crear Bultos
          </Button>
        </Box>
      ) : (
        <Grid container spacing={2}>
          {bultos.map((bulto) => (
            <Grid item xs={12} sm={6} md={4} key={bulto.id}>
              <BultoCard
                bulto={bulto}
                totalBultos={bultos.length}
                onVerEtiqueta={handleVerEtiqueta}
                onImprimir={handleImprimir}
              />
            </Grid>
          ))}
        </Grid>
      )}
    </Container>
  );
};


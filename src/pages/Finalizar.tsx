import { useState } from 'react';
import {
  Container,
  Typography,
  Box,
  Button,
  Paper,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Alert,
} from '@mui/material';
import {
  ArrowBack,
  CheckCircle,
  Cancel,
  Inventory,
  PhotoCamera,
  Edit,
  LocalShipping,
} from '@mui/icons-material';
import { useNavigate, useParams } from 'react-router-dom';
import { usePedido } from '../hooks/usePedido';
import { useBultos } from '../hooks/useBultos';
import { usePhotos } from '../hooks/usePhotos';
import { LoadingSpinner } from '../components/LoadingSpinner';

export const Finalizar: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const pedidoId = id ? parseInt(id) : null;
  const navigate = useNavigate();
  const { pedido, isLoading, finalizarPedido, isFinalizing } = usePedido(pedidoId);
  const { bultos } = useBultos(pedidoId);
  const { fotos } = usePhotos(pedidoId);
  const [openDialog, setOpenDialog] = useState(false);

  const checklist = [
    {
      label: 'Bultos creados',
      completed: bultos.length > 0,
      icon: <Inventory />,
    },
    {
      label: 'Fotos subidas',
      completed: (fotos.length > 0),
      icon: <PhotoCamera />,
    },
    {
      label: 'Firma registrada',
      completed: !!pedido?.firma,
      icon: <Edit />,
    },
    {
      label: 'Escaneos completados',
      completed: bultos.every((b) => b.estado === 'escaneado' || b.estado === 'entregado'),
      icon: <LocalShipping />,
    },
  ];

  const allCompleted = checklist.every((item) => item.completed);

  const handleFinalizar = () => {
    setOpenDialog(true);
  };

  const handleConfirmFinalizar = () => {
    finalizarPedido();
    setOpenDialog(false);
    setTimeout(() => {
      navigate('/');
    }, 2000);
  };

  if (isLoading) {
    return <LoadingSpinner fullScreen />;
  }

  return (
    <Container maxWidth="md" sx={{ mt: 4, mb: 4 }}>
      <Box display="flex" alignItems="center" mb={3}>
        <Button
          startIcon={<ArrowBack />}
          onClick={() => navigate(`/buscar-pedido`)}
          sx={{ mr: 2 }}
        >
          Volver
        </Button>
        <Typography variant="h4" component="h1">
          Finalizar Entrega
        </Typography>
      </Box>

      <Paper sx={{ p: 3, mb: 3 }}>
        <Typography variant="h6" gutterBottom>
          Checklist de Finalización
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
                secondary={
                  item.completed
                    ? 'Completado'
                    : 'Pendiente'
                }
              />
            </ListItem>
          ))}
        </List>
      </Paper>

      {!allCompleted && (
        <Alert severity="warning" sx={{ mb: 3 }}>
          Completa todos los items del checklist antes de finalizar el pedido.
        </Alert>
      )}

      <Box display="flex" justifyContent="center">
        <Button
          variant="contained"
          color="success"
          size="large"
          onClick={handleFinalizar}
          disabled={!allCompleted || isFinalizing}
          sx={{ minWidth: 200, py: 1.5 }}
        >
          {isFinalizing ? 'Finalizando...' : '👉 Finalizar Entrega'}
        </Button>
      </Box>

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


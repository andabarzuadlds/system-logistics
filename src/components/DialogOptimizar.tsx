import { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  Box,
  CircularProgress,
  Alert,
} from '@mui/material';
import { Tune } from '@mui/icons-material';

interface DialogOptimizarProps {
  open: boolean;
  onClose: () => void;
  onOptimizar: () => Promise<void>;
}

export const DialogOptimizar: React.FC<DialogOptimizarProps> = ({
  open,
  onClose,
  onOptimizar,
}) => {
  const [optimizando, setOptimizando] = useState(false);

  const handleOptimizar = async () => {
    setOptimizando(true);
    try {
      await onOptimizar();
      onClose();
    } catch (error) {
      console.error('Error al optimizar:', error);
    } finally {
      setOptimizando(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>
        <Box display="flex" alignItems="center" gap={1}>
          <Tune />
          Optimizar Ruta
        </Box>
      </DialogTitle>
      <DialogContent>
        <Alert severity="info" sx={{ mb: 2 }}>
          La optimización calculará el orden óptimo de los puntos de entrega para minimizar
          la distancia total recorrida.
        </Alert>
        <Typography variant="body2" color="text.secondary">
          ¿Deseas optimizar el orden de los puntos de entrega de esta ruta?
        </Typography>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} disabled={optimizando}>
          Cancelar
        </Button>
        <Button
          onClick={handleOptimizar}
          variant="contained"
          startIcon={optimizando ? <CircularProgress size={16} /> : <Tune />}
          disabled={optimizando}
        >
          {optimizando ? 'Optimizando...' : 'Optimizar'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};


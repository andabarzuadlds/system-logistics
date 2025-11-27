import { useState } from 'react';
import {
  Card,
  CardContent,
  Typography,
  Box,
  Chip,
  Button,
  Grid,
  Tooltip,
  Snackbar,
  Alert,
} from '@mui/material';
import {
  Inventory,
  QrCode,
  Print,
  CheckCircle,
  Pending,
  LocalShipping,
  ContentCopy,
} from '@mui/icons-material';
import { Bulto } from '../api/pedidos';
import { QRCode } from './QRCode';

interface BultoCardProps {
  bulto: Bulto;
  totalBultos: number;
  onVerEtiqueta?: (bulto: Bulto) => void;
  onImprimir?: (bulto: Bulto) => void;
}

export const BultoCard: React.FC<BultoCardProps> = ({
  bulto,
  totalBultos,
  onVerEtiqueta,
  onImprimir,
}) => {
  const estado = bulto.estado || 'pendiente';
  const [copied, setCopied] = useState(false);

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(bulto.codigo);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Error al copiar:', err);
    }
  };

  const getEstadoIcon = () => {
    switch (estado) {
      case 'entregado':
        return <CheckCircle color="success" />;
      case 'escaneado':
        return <LocalShipping color="info" />;
      default:
        return <Pending color="warning" />;
    }
  };

  const getEstadoColor = (): 'success' | 'info' | 'warning' | 'default' => {
    switch (estado) {
      case 'entregado':
        return 'success';
      case 'escaneado':
        return 'info';
      case 'pendiente':
        return 'warning';
      default:
        return 'default';
    }
  };

  return (
    <Card sx={{ mb: 2 }}>
      <CardContent>
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
          <Box display="flex" alignItems="center" gap={1}>
            <Inventory />
            <Typography variant="h6">
              Bulto {bulto.numero}/{totalBultos}
            </Typography>
          </Box>
          <Chip
            icon={getEstadoIcon()}
            label={estado.toUpperCase()}
            color={getEstadoColor()}
            size="small"
          />
        </Box>

        <Box mb={2}>
          <Box display="flex" alignItems="center" justifyContent="space-between" mb={1}>
            <Typography variant="body2" color="text.secondary">
              Código único:
            </Typography>
            <Tooltip title="Copiar código">
              <Button
                size="small"
                startIcon={<ContentCopy />}
                onClick={handleCopyCode}
                sx={{ minWidth: 'auto', p: 0.5 }}
              >
                Copiar
              </Button>
            </Tooltip>
          </Box>
          <Typography variant="body1" fontWeight="bold" fontFamily="monospace">
            {bulto.codigo}
          </Typography>
        </Box>

        <Tooltip title="Toca para copiar el código. Luego pégalo en el campo de escaneo.">
          <Box
            display="flex"
            justifyContent="center"
            mb={2}
            p={2}
            bgcolor="grey.50"
            borderRadius={1}
            sx={{
              cursor: 'pointer',
              transition: 'background-color 0.2s',
              '&:hover': {
                bgcolor: 'grey.100',
              },
              '&:active': {
                bgcolor: 'grey.200',
              },
            }}
            onClick={handleCopyCode}
          >
            <QRCode value={bulto.codigo} size={150} />
          </Box>
        </Tooltip>

        <Grid container spacing={1}>
          <Grid item xs={6}>
            <Button
              fullWidth
              variant="outlined"
              startIcon={<QrCode />}
              onClick={() => onVerEtiqueta?.(bulto)}
              size="small"
            >
              Ver Etiqueta
            </Button>
          </Grid>
          <Grid item xs={6}>
            <Button
              fullWidth
              variant="outlined"
              startIcon={<Print />}
              onClick={() => onImprimir?.(bulto)}
              size="small"
            >
              Imprimir
            </Button>
          </Grid>
        </Grid>
      </CardContent>
      <Snackbar
        open={copied}
        autoHideDuration={2000}
        onClose={() => setCopied(false)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert severity="success" onClose={() => setCopied(false)}>
          Código copiado al portapapeles
        </Alert>
      </Snackbar>
    </Card>
  );
};


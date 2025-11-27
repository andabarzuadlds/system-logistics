import React from 'react';
import {
  Card,
  CardContent,
  Typography,
  Box,
  Grid,
  Chip,
  ImageList,
  ImageListItem,
  Paper,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Divider,
} from '@mui/material';
import {
  CheckCircle,
  Inventory,
  PhotoCamera,
  Edit,
  QrCodeScanner,
  LocalShipping,
} from '@mui/icons-material';
import { Pedido } from '../api/pedidos';
import { Bulto } from '../api/pedidos';
import { BultoCard } from './BultoCard';

interface PedidoFinalizadoViewProps {
  pedido: Pedido;
  bultos: Bulto[];
  fotos: Array<{ id: number; url: string }>;
}

export const PedidoFinalizadoView: React.FC<PedidoFinalizadoViewProps> = ({
  pedido,
  bultos,
  fotos,
}) => {
  const bultosEscaneados = bultos.filter(
    (b) => b.estado === 'escaneado' || b.estado === 'entregado'
  ).length;
  const todasFotos = fotos.length > 0;
  const firmaRegistrada = !!pedido.firma;

  const checklist = [
    {
      label: 'Bultos creados',
      completed: bultos.length > 0,
      icon: <Inventory />,
      count: `${bultos.length} bulto(s)`,
    },
    {
      label: 'Bultos escaneados',
      completed: bultosEscaneados === bultos.length && bultos.length > 0,
      icon: <QrCodeScanner />,
      count: `${bultosEscaneados}/${bultos.length} escaneado(s)`,
    },
    {
      label: 'Fotos subidas',
      completed: todasFotos,
      icon: <PhotoCamera />,
      count: `${fotos.length} foto(s)`,
    },
    {
      label: 'Firma registrada',
      completed: firmaRegistrada,
      icon: <Edit />,
      count: firmaRegistrada ? 'Registrada' : 'No registrada',
    },
  ];

  return (
    <Box>
      {/* Header con estado finalizado */}
      <Card sx={{ mb: 3, bgcolor: 'success.light', color: 'success.contrastText' }}>
        <CardContent>
          <Box display="flex" alignItems="center" gap={2}>
            <CheckCircle sx={{ fontSize: 48 }} />
            <Box>
              <Typography variant="h5" component="h2" fontWeight="bold">
                Pedido Finalizado
              </Typography>
              <Typography variant="body2">
                Este pedido ha sido completado y entregado exitosamente
              </Typography>
            </Box>
          </Box>
        </CardContent>
      </Card>

      {/* Checklist de verificación */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Checklist de Verificación
          </Typography>
          <List>
            {checklist.map((item, index) => (
              <ListItem key={index}>
                <ListItemIcon>
                  {item.completed ? (
                    <CheckCircle color="success" />
                  ) : (
                    <CheckCircle color="disabled" />
                  )}
                </ListItemIcon>
                <ListItemText
                  primary={
                    <Box display="flex" alignItems="center" gap={1}>
                      <Typography variant="body1">{item.label}</Typography>
                      <Chip
                        label={item.count}
                        size="small"
                        color={item.completed ? 'success' : 'default'}
                        variant="outlined"
                      />
                    </Box>
                  }
                  secondary={item.completed ? 'Completado' : 'Pendiente'}
                />
              </ListItem>
            ))}
          </List>
        </CardContent>
      </Card>

      {/* Bultos */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Box display="flex" alignItems="center" gap={1} mb={2}>
            <Inventory />
            <Typography variant="h6">
              Bultos ({bultos.length})
            </Typography>
          </Box>
          <Grid container spacing={2}>
            {bultos.map((bulto) => (
              <Grid item xs={12} sm={6} md={4} key={bulto.id}>
                <BultoCard
                  bulto={bulto}
                  totalBultos={bultos.length}
                  onVerEtiqueta={(b) => {
                    const url = `https://api.dlds.cl/api/pedidos/${pedido.id}/bultos/${b.id}/etiqueta`;
                    window.open(url, '_blank');
                  }}
                />
              </Grid>
            ))}
          </Grid>
        </CardContent>
      </Card>

      {/* Fotografías */}
      {fotos.length > 0 && (
        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Box display="flex" alignItems="center" gap={1} mb={2}>
              <PhotoCamera />
              <Typography variant="h6">
                Fotografías ({fotos.length})
              </Typography>
            </Box>
            <ImageList cols={3} gap={8}>
              {fotos.map((foto) => (
                <ImageListItem key={foto.id}>
                  <img
                    src={foto.url}
                    alt={`Foto del pedido ${pedido.id}`}
                    loading="lazy"
                    style={{
                      width: '100%',
                      height: '200px',
                      objectFit: 'cover',
                      borderRadius: '8px',
                      cursor: 'pointer',
                    }}
                    onClick={() => window.open(foto.url, '_blank')}
                  />
                </ImageListItem>
              ))}
            </ImageList>
          </CardContent>
        </Card>
      )}

      {/* Firma */}
      {pedido.firma && (
        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Box display="flex" alignItems="center" gap={1} mb={2}>
              <Edit />
              <Typography variant="h6">Firma del Cliente</Typography>
            </Box>
            <Paper
              sx={{
                p: 2,
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                bgcolor: 'grey.50',
                borderRadius: 2,
                cursor: 'pointer',
              }}
              onClick={() => window.open(pedido.firma, '_blank')}
            >
              <img
                src={pedido.firma}
                alt="Firma del cliente"
                style={{
                  maxWidth: '100%',
                  maxHeight: '300px',
                  objectFit: 'contain',
                }}
              />
            </Paper>
          </CardContent>
        </Card>
      )}

      {/* Resumen final */}
      <Card>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Resumen de Entrega
          </Typography>
          <Divider sx={{ my: 2 }} />
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <Typography variant="body2" color="text.secondary">
                Fecha de finalización
              </Typography>
              <Typography variant="body1" fontWeight="medium">
                {new Date(pedido.updated_at).toLocaleString('es-ES', {
                  dateStyle: 'long',
                  timeStyle: 'short',
                })}
              </Typography>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Typography variant="body2" color="text.secondary">
                Estado
              </Typography>
              <Chip
                label={pedido.estado}
                color="success"
                icon={<LocalShipping />}
                sx={{ mt: 0.5 }}
              />
            </Grid>
          </Grid>
        </CardContent>
      </Card>
    </Box>
  );
};


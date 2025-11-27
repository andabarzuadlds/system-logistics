import { useState } from 'react';
import {
  Container,
  Typography,
  Box,
  Paper,
  Grid,
  Button,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Checkbox,
  Chip,
  IconButton,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  CircularProgress,
} from '@mui/material';
import {
  ArrowBack,
  Download,
  Description,
  Refresh,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useBultosPorPeriodo } from '../hooks/useBultosPorPeriodo';
import { bultosApi } from '../api/pedidos';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { toast } from 'react-toastify';

export const GestionEtiquetas: React.FC = () => {
  const navigate = useNavigate();
  const [periodo, setPeriodo] = useState<'hoy' | 'semana' | 'mes' | 'año'>('hoy');
  const [selectedBultos, setSelectedBultos] = useState<number[]>([]);
  const [openDialog, setOpenDialog] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);

  const { bultos, periodo: periodoInfo, isLoading, error, refetch } = useBultosPorPeriodo({ periodo });

  const handleSelectAll = () => {
    if (selectedBultos.length === bultos.length) {
      setSelectedBultos([]);
    } else {
      setSelectedBultos(bultos.map((b) => b.id));
    }
  };

  const handleSelectBulto = (bultoId: number) => {
    setSelectedBultos((prev) =>
      prev.includes(bultoId) ? prev.filter((id) => id !== bultoId) : [...prev, bultoId]
    );
  };

  const handleDescargarIndividual = (bultoId: number) => {
    bultosApi.descargarEtiqueta(bultoId, 'pdf');
  };

  const handleDescargarLote = async () => {
    if (selectedBultos.length === 0) {
      toast.warning('Selecciona al menos un bulto para descargar');
      return;
    }

    setIsDownloading(true);
    try {
      const blob = await bultosApi.generarEtiquetasLote(selectedBultos, 'pdf');
      
      // Crear URL del blob y descargar
      // Para PDF en lote, el backend devuelve un único PDF con todas las etiquetas en diferentes páginas
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `etiquetas-lote-${new Date().toISOString().split('T')[0]}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);

      toast.success(`${selectedBultos.length} etiqueta(s) descargada(s) correctamente en formato PDF`);
      setSelectedBultos([]);
      setOpenDialog(false);
    } catch (error: any) {
      toast.error('Error al descargar etiquetas: ' + (error.message || 'Error desconocido'));
    } finally {
      setIsDownloading(false);
    }
  };

  const formatDate = (dateString: string) => {
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('es-ES', { 
        day: '2-digit', 
        month: 'short', 
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return dateString;
    }
  };

  if (isLoading) {
    return <LoadingSpinner />;
  }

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
          Gestión de Etiquetas
        </Typography>
        <FormControl sx={{ minWidth: 150 }}>
          <InputLabel>Período</InputLabel>
          <Select
            value={periodo}
            label="Período"
            onChange={(e) => {
              setPeriodo(e.target.value as 'hoy' | 'semana' | 'mes' | 'año');
              setSelectedBultos([]);
            }}
          >
            <MenuItem value="hoy">Hoy</MenuItem>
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

      {/* Información del período */}
      {periodoInfo && (
        <Paper sx={{ p: 2, mb: 3 }}>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} sm={6} md={3}>
              <Typography variant="body2" color="text.secondary">
                Período
              </Typography>
              <Typography variant="h6" sx={{ fontWeight: 600 }}>
                {periodoInfo.fecha_inicio} - {periodoInfo.fecha_fin}
              </Typography>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Typography variant="body2" color="text.secondary">
                Total de Bultos
              </Typography>
              <Typography variant="h6" sx={{ fontWeight: 600, color: 'primary.main' }}>
                {periodoInfo.total_bultos}
              </Typography>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Typography variant="body2" color="text.secondary">
                Seleccionados
              </Typography>
              <Typography variant="h6" sx={{ fontWeight: 600, color: 'success.main' }}>
                {selectedBultos.length}
              </Typography>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Button
                variant="contained"
                startIcon={<Download />}
                onClick={() => setOpenDialog(true)}
                disabled={selectedBultos.length === 0 || isDownloading}
                fullWidth
                size="large"
              >
                {isDownloading ? 'Descargando...' : 'Descargar Lote'}
              </Button>
            </Grid>
          </Grid>
        </Paper>
      )}

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          Error al cargar los bultos. Por favor, intenta nuevamente.
        </Alert>
      )}

      {/* Tabla de bultos */}
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell padding="checkbox">
                <Checkbox
                  indeterminate={selectedBultos.length > 0 && selectedBultos.length < bultos.length}
                  checked={bultos.length > 0 && selectedBultos.length === bultos.length}
                  onChange={handleSelectAll}
                />
              </TableCell>
              <TableCell sx={{ fontWeight: 700 }}>ID Bulto</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Pedido</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Cliente</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Ciudad/Región</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Código</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Bulto</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Estado</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Fecha Creación</TableCell>
              <TableCell sx={{ fontWeight: 700 }} align="center">
                Acciones
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {bultos.length === 0 ? (
              <TableRow>
                <TableCell colSpan={10} align="center" sx={{ py: 4 }}>
                  <Alert severity="info">No hay bultos para el período seleccionado</Alert>
                </TableCell>
              </TableRow>
            ) : (
              bultos.map((bulto) => (
                <TableRow key={bulto.id} hover>
                  <TableCell padding="checkbox">
                    <Checkbox
                      checked={selectedBultos.includes(bulto.id)}
                      onChange={() => handleSelectBulto(bulto.id)}
                    />
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>
                      #{bulto.id}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2">#{bulto.pedido_id}</Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2">{bulto.cliente.nombre}</Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2">{bulto.ciudad || '-'}</Typography>
                    {bulto.region && (
                      <Typography variant="caption" color="text.secondary">
                        {bulto.region}
                      </Typography>
                    )}
                  </TableCell>
                  <TableCell>
                    <Typography
                      variant="body2"
                      sx={{ fontFamily: 'monospace', fontSize: '0.875rem' }}
                    >
                      {bulto.codigo_unico}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2">{bulto.numeracion}</Typography>
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={bulto.estado}
                      color={
                        bulto.estado === 'entregado'
                          ? 'success'
                          : bulto.estado === 'escaneado'
                          ? 'info'
                          : 'default'
                      }
                      size="small"
                    />
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2">{formatDate(bulto.created_at)}</Typography>
                  </TableCell>
                  <TableCell align="center">
                    <Box display="flex" gap={0.5} justifyContent="center">
                      <IconButton
                        size="small"
                        color="primary"
                        onClick={() => handleDescargarIndividual(bulto.id)}
                        title="Descargar PDF"
                      >
                        <Description fontSize="small" />
                      </IconButton>
                    </Box>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Diálogo para descargar en lote */}
      <Dialog open={openDialog} onClose={() => setOpenDialog(false)}>
        <DialogTitle>Descargar Etiquetas en Lote</DialogTitle>
        <DialogContent>
          <DialogContentText gutterBottom>
            Se descargarán {selectedBultos.length} etiqueta(s) en formato PDF.
          </DialogContentText>
          <Alert severity="info" sx={{ mt: 2 }}>
            Las etiquetas PDF se descargarán en un archivo ZIP que contiene todas las etiquetas.
            Puedes extraer y imprimir cada etiqueta individualmente.
          </Alert>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDialog(false)}>Cancelar</Button>
          <Button
            onClick={handleDescargarLote}
            variant="contained"
            disabled={isDownloading}
            startIcon={isDownloading ? <CircularProgress size={20} /> : <Download />}
          >
            {isDownloading ? 'Descargando...' : 'Descargar PDF'}
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};


import { useState } from 'react';
import {
  Container,
  Typography,
  Box,
  Paper,
  Switch,
  FormControlLabel,
  Button,
  Divider,
  Alert,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  ListItem,
  ListItemText,
  List,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
} from '@mui/material';
import {
  ArrowBack,
  DarkMode,
  LightMode,
  Settings as SettingsIcon,
  Notifications,
  VolumeUp,
  Refresh,
  Person,
  Storage,
  Delete,
  Info,
  RestartAlt,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useThemeMode } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { useAppSettings } from '../hooks/useAppSettings';

export const Configuracion: React.FC = () => {
  const navigate = useNavigate();
  const { mode, toggleTheme } = useThemeMode();
  const { user } = useAuth();
  const { settings, updateSetting, resetSettings } = useAppSettings();
  const [showSuccess, setShowSuccess] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [openClearCacheDialog, setOpenClearCacheDialog] = useState(false);
  const [openResetDialog, setOpenResetDialog] = useState(false);

  const showSuccessAlert = (message: string) => {
    setSuccessMessage(message);
    setShowSuccess(true);
    setTimeout(() => {
      setShowSuccess(false);
      setSuccessMessage('');
    }, 3000);
  };

  const handleToggleTheme = () => {
    toggleTheme();
    showSuccessAlert('Tema actualizado correctamente');
  };

  const handleClearCache = () => {
    // Limpiar caché de React Query
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    // Limpiar otros datos temporales si existen
    showSuccessAlert('Caché limpiado correctamente. Por favor, inicia sesión nuevamente.');
    setOpenClearCacheDialog(false);
    setTimeout(() => {
      window.location.href = '/login';
    }, 2000);
  };

  const handleResetSettings = () => {
    resetSettings();
    showSuccessAlert('Configuraciones restablecidas a los valores por defecto');
    setOpenResetDialog(false);
  };

  const handleSettingChange = <K extends keyof typeof settings>(
    key: K,
    value: typeof settings[K]
  ) => {
    updateSetting(key, value);
    showSuccessAlert('Configuración actualizada');
  };

  return (
    <Container maxWidth="md" sx={{ py: { xs: 2, sm: 3 }, px: { xs: 1, sm: 3 } }}>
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
          Configuración
        </Typography>
      </Box>

      {showSuccess && (
        <Alert severity="success" sx={{ mb: 3 }} onClose={() => setShowSuccess(false)}>
          {successMessage}
        </Alert>
      )}

      <Paper sx={{ p: { xs: 2, sm: 3 }, mb: 3 }}>
        <Box display="flex" alignItems="center" mb={3}>
          <SettingsIcon sx={{ fontSize: 32, mr: 2, color: 'primary.main' }} />
          <Typography variant="h5" component="h2" sx={{ fontWeight: 600 }}>
            Apariencia
          </Typography>
        </Box>

        <Divider sx={{ mb: 3 }} />

        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            p: 2,
            borderRadius: 2,
            bgcolor: 'background.paper',
            border: '1px solid',
            borderColor: 'divider',
          }}
        >
          <Box display="flex" alignItems="center" gap={2}>
            {mode === 'dark' ? (
              <DarkMode sx={{ fontSize: 32, color: 'primary.main' }} />
            ) : (
              <LightMode sx={{ fontSize: 32, color: 'warning.main' }} />
            )}
            <Box>
              <Typography variant="h6" sx={{ fontWeight: 600 }}>
                Modo {mode === 'dark' ? 'Oscuro' : 'Claro'}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {mode === 'dark'
                  ? 'Interfaz con colores oscuros para reducir la fatiga visual'
                  : 'Interfaz con colores claros para una mejor legibilidad'}
              </Typography>
            </Box>
          </Box>
          <FormControlLabel
            control={
          <Switch
            checked={mode === 'dark'}
            onChange={handleToggleTheme}
            sx={{
              '& .MuiSwitch-switchBase.Mui-checked': {
                color: 'primary.main',
              },
              '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': {
                backgroundColor: 'primary.main',
              },
            }}
          />
            }
            label=""
            sx={{ m: 0 }}
          />
        </Box>

        <Box mt={3}>
          <Typography variant="body2" color="text.secondary">
            El tema seleccionado se guardará automáticamente y se aplicará en todas las páginas
            de la aplicación.
          </Typography>
        </Box>
      </Paper>

      {/* Perfil de Usuario */}
      <Paper sx={{ p: { xs: 2, sm: 3 }, mb: 3 }}>
        <Box display="flex" alignItems="center" mb={3}>
          <Person sx={{ fontSize: 32, mr: 2, color: 'primary.main' }} />
          <Typography variant="h5" component="h2" sx={{ fontWeight: 600 }}>
            Perfil de Usuario
          </Typography>
        </Box>
        <Divider sx={{ mb: 3 }} />
        {user && (
          <List>
            <ListItem>
              <ListItemText
                primary="Nombre"
                secondary={user.name || 'No disponible'}
              />
            </ListItem>
            <ListItem>
              <ListItemText
                primary="Email"
                secondary={user.email || 'No disponible'}
              />
            </ListItem>
          </List>
        )}
      </Paper>

      {/* Notificaciones */}
      <Paper sx={{ p: { xs: 2, sm: 3 }, mb: 3 }}>
        <Box display="flex" alignItems="center" mb={3}>
          <Notifications sx={{ fontSize: 32, mr: 2, color: 'primary.main' }} />
          <Typography variant="h5" component="h2" sx={{ fontWeight: 600 }}>
            Notificaciones
          </Typography>
        </Box>
        <Divider sx={{ mb: 3 }} />

        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            p: 2,
            borderRadius: 2,
            bgcolor: 'background.paper',
            border: '1px solid',
            borderColor: 'divider',
            mb: 2,
          }}
        >
          <Box display="flex" alignItems="center" gap={2}>
            <VolumeUp sx={{ fontSize: 28, color: 'primary.main' }} />
            <Box>
              <Typography variant="h6" sx={{ fontWeight: 600 }}>
                Sonidos
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Activar sonidos de notificación
              </Typography>
            </Box>
          </Box>
          <Switch
            checked={settings.soundEnabled}
            onChange={(e) => handleSettingChange('soundEnabled', e.target.checked)}
          />
        </Box>

        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            p: 2,
            borderRadius: 2,
            bgcolor: 'background.paper',
            border: '1px solid',
            borderColor: 'divider',
          }}
        >
          <Box display="flex" alignItems="center" gap={2}>
            <Notifications sx={{ fontSize: 28, color: 'primary.main' }} />
            <Box>
              <Typography variant="h6" sx={{ fontWeight: 600 }}>
                Notificaciones
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Mostrar notificaciones en pantalla
              </Typography>
            </Box>
          </Box>
          <Switch
            checked={settings.notificationsEnabled}
            onChange={(e) => handleSettingChange('notificationsEnabled', e.target.checked)}
          />
        </Box>
      </Paper>

      {/* Actualización Automática */}
      <Paper sx={{ p: { xs: 2, sm: 3 }, mb: 3 }}>
        <Box display="flex" alignItems="center" mb={3}>
          <Refresh sx={{ fontSize: 32, mr: 2, color: 'primary.main' }} />
          <Typography variant="h5" component="h2" sx={{ fontWeight: 600 }}>
            Actualización Automática
          </Typography>
        </Box>
        <Divider sx={{ mb: 3 }} />

        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            p: 2,
            borderRadius: 2,
            bgcolor: 'background.paper',
            border: '1px solid',
            borderColor: 'divider',
            mb: 2,
          }}
        >
          <Box>
            <Typography variant="h6" sx={{ fontWeight: 600 }}>
              Auto-actualización
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Actualizar datos automáticamente
            </Typography>
          </Box>
          <Switch
            checked={settings.autoRefresh}
            onChange={(e) => handleSettingChange('autoRefresh', e.target.checked)}
          />
        </Box>

        {settings.autoRefresh && (
          <FormControl fullWidth sx={{ mt: 2 }}>
            <InputLabel>Intervalo de actualización</InputLabel>
            <Select
              value={settings.refreshInterval}
              label="Intervalo de actualización"
              onChange={(e) => handleSettingChange('refreshInterval', Number(e.target.value))}
            >
              <MenuItem value={10}>10 segundos</MenuItem>
              <MenuItem value={30}>30 segundos</MenuItem>
              <MenuItem value={60}>1 minuto</MenuItem>
              <MenuItem value={120}>2 minutos</MenuItem>
              <MenuItem value={300}>5 minutos</MenuItem>
            </Select>
          </FormControl>
        )}
      </Paper>

      {/* Visualización */}
      <Paper sx={{ p: { xs: 2, sm: 3 }, mb: 3 }}>
        <Box display="flex" alignItems="center" mb={3}>
          <Info sx={{ fontSize: 32, mr: 2, color: 'primary.main' }} />
          <Typography variant="h5" component="h2" sx={{ fontWeight: 600 }}>
            Visualización
          </Typography>
        </Box>
        <Divider sx={{ mb: 3 }} />

        <FormControl fullWidth>
          <InputLabel>Resultados por página</InputLabel>
          <Select
            value={settings.resultsPerPage}
            label="Resultados por página"
            onChange={(e) => handleSettingChange('resultsPerPage', Number(e.target.value))}
          >
            <MenuItem value={25}>25</MenuItem>
            <MenuItem value={50}>50</MenuItem>
            <MenuItem value={100}>100</MenuItem>
            <MenuItem value={200}>200</MenuItem>
          </Select>
        </FormControl>
      </Paper>

      {/* Mantenimiento */}
      <Paper sx={{ p: { xs: 2, sm: 3 }, mb: 3 }}>
        <Box display="flex" alignItems="center" mb={3}>
          <Storage sx={{ fontSize: 32, mr: 2, color: 'primary.main' }} />
          <Typography variant="h5" component="h2" sx={{ fontWeight: 600 }}>
            Mantenimiento
          </Typography>
        </Box>
        <Divider sx={{ mb: 3 }} />

        <Box display="flex" flexDirection="column" gap={2}>
          <Button
            variant="outlined"
            startIcon={<Delete />}
            onClick={() => setOpenClearCacheDialog(true)}
            color="warning"
            fullWidth
            sx={{ py: 1.5 }}
          >
            Limpiar Caché
          </Button>
          <Button
            variant="outlined"
            startIcon={<RestartAlt />}
            onClick={() => setOpenResetDialog(true)}
            color="error"
            fullWidth
            sx={{ py: 1.5 }}
          >
            Restablecer Configuraciones
          </Button>
        </Box>
      </Paper>

      {/* Información de la Aplicación */}
      <Paper sx={{ p: { xs: 2, sm: 3 } }}>
        <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
          Información de la Aplicación
        </Typography>
        <Divider sx={{ mb: 2 }} />
        <Box>
          <Typography variant="body2" color="text.secondary" gutterBottom>
            <strong>Versión:</strong> 1.0.0
          </Typography>
          <Typography variant="body2" color="text.secondary" gutterBottom>
            <strong>Nombre:</strong> Picking & Shipping
          </Typography>
          <Typography variant="body2" color="text.secondary" gutterBottom>
            <strong>Navegador:</strong> {navigator.userAgent.split(' ')[0]}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            <strong>Desarrollado por:</strong> Andrés Abarzúa
          </Typography>
        </Box>
      </Paper>

      {/* Diálogo de confirmación - Limpiar Caché */}
      <Dialog open={openClearCacheDialog} onClose={() => setOpenClearCacheDialog(false)}>
        <DialogTitle>Limpiar Caché</DialogTitle>
        <DialogContent>
          <DialogContentText>
            ¿Estás seguro de que deseas limpiar el caché? Esto cerrará tu sesión y deberás
            iniciar sesión nuevamente.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenClearCacheDialog(false)}>Cancelar</Button>
          <Button onClick={handleClearCache} color="warning" variant="contained">
            Limpiar
          </Button>
        </DialogActions>
      </Dialog>

      {/* Diálogo de confirmación - Restablecer */}
      <Dialog open={openResetDialog} onClose={() => setOpenResetDialog(false)}>
        <DialogTitle>Restablecer Configuraciones</DialogTitle>
        <DialogContent>
          <DialogContentText>
            ¿Estás seguro de que deseas restablecer todas las configuraciones a los valores
            por defecto? Esta acción no se puede deshacer.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenResetDialog(false)}>Cancelar</Button>
          <Button onClick={handleResetSettings} color="error" variant="contained">
            Restablecer
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};


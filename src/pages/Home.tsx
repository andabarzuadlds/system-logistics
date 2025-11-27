import {
  Container,
  Grid,
  Card,
  CardContent,
  CardActionArea,
  Button,
  Typography,
  Box,
  AppBar,
  Toolbar,
  IconButton,
  Avatar,
  Menu,
  MenuItem,
  Divider,
  useTheme,
} from '@mui/material';
import {
  Search,
  Settings,
  Logout,
  Dashboard as DashboardIcon,
  LocalShipping,
  Route,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useState } from 'react';

export const Home: React.FC = () => {
  const navigate = useNavigate();
  const theme = useTheme();
  const { user, logout } = useAuth();
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);

  const menuItems = [
    {
      title: 'Buscar Pedido',
      icon: <Search />,
      path: '/buscar-pedido',
      color: 'primary',
      description: 'Busca un pedido por ID o código',
    },
    {
      title: 'Gestión de Etiquetas',
      icon: <LocalShipping />,
      path: '/gestion-etiquetas',
      color: 'warning',
      description: 'Ver, descargar e imprimir etiquetas en lote',
    },
    {
      title: 'Gestor de Rutas',
      icon: <Route />,
      path: '/gestion-rutas',
      color: 'secondary',
      description: 'Gestionar rutas, vehículos y optimización de entregas',
    },
    {
      title: 'Dashboard',
      icon: <DashboardIcon />,
      path: '/dashboard',
      color: 'success',
      description: 'Ver estadísticas y pedidos finalizados',
    },
    // {
    //   title: 'Reportes',
    //   icon: <Assessment />,
    //   path: '/reportes',
    //   color: 'info',
    //   description: 'Análisis y gráficos de rendimiento',
    // },
    {
      title: 'Configuración',
      icon: <Settings />,
      path: '/configuracion',
      color: 'default',
      description: 'Ajustes de la aplicación',
    },
  ];

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleLogout = () => {
    handleMenuClose();
    logout();
  };

  return (
    <>
      <AppBar position="sticky" elevation={2} sx={{ borderRadius: 0 }}>
        <Toolbar sx={{ minHeight: { xs: '64px', sm: '64px' } }}>
          <Box
            sx={{
              width: { xs: 40, sm: 48 },
              height: { xs: 40, sm: 48 },
              borderRadius: '50%',
              backgroundColor: 'white',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              mr: 2,
              p: 0.5,
              overflow: 'hidden',
            }}
          >
            <Box
              component="img"
              src="https://dlds.cl/icons/logo.svg"
              alt="DLDS Logo"
              sx={{
                width: '120%',
                height: '120%',
                objectFit: 'contain',
                transform: 'scale(1.2)',
              }}
            />
          </Box>
          <Typography variant="h6" component="div" sx={{ flexGrow: 1, fontWeight: 700 }}>
            Gestión de Logística
          </Typography>
          {user && (
            <>
              <Box sx={{ display: { xs: 'none', sm: 'flex' }, alignItems: 'center', mr: 2 }}>
                <Typography variant="body2" sx={{ mr: 1 }}>
                  {user.name}
                </Typography>
              </Box>
              <IconButton
                size="large"
                edge="end"
                color="inherit"
                onClick={handleMenuOpen}
                sx={{ ml: 1 }}
              >
                <Avatar sx={{ width: 32, height: 32, bgcolor: 'secondary.main' }}>
                  {user.name.charAt(0).toUpperCase()}
                </Avatar>
              </IconButton>
              <Menu
                anchorEl={anchorEl}
                open={Boolean(anchorEl)}
                onClose={handleMenuClose}
                anchorOrigin={{
                  vertical: 'bottom',
                  horizontal: 'right',
                }}
                transformOrigin={{
                  vertical: 'top',
                  horizontal: 'right',
                }}
              >
                <MenuItem disabled>
                  <Box>
                    <Typography variant="body2" fontWeight={600}>
                      {user.name}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {user.email}
                    </Typography>
                  </Box>
                </MenuItem>
                <Divider />
                <MenuItem onClick={handleLogout}>
                  <Logout sx={{ mr: 1.5 }} fontSize="small" />
                  Cerrar Sesión
                </MenuItem>
              </Menu>
            </>
          )}
        </Toolbar>
      </AppBar>

      <Container maxWidth="lg" sx={{ py: { xs: 2, sm: 4 }, px: { xs: 1, sm: 3 } }}>
        <Box mb={4} textAlign="center">
          <Typography
            variant="h4"
            component="h1"
            gutterBottom
            sx={{
              fontWeight: 700,
              fontSize: { xs: '1.75rem', sm: '2rem' },
              mb: 1
            }}
          >
            Gestión de Logistica para DLDS Distribuidores
          </Typography>
          <Typography
            variant="body1"
            color="text.secondary"
            sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}
          >
            Selecciona una opción para continuar
          </Typography>
        </Box>

        <Grid container spacing={{ xs: 2, sm: 3 }}>
          {menuItems.map((item) => (
            <Grid item xs={12} sm={6} md={6} key={item.path}>
              <Card
                sx={{
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  borderRadius: 3,
                  overflow: 'hidden',
                }}
              >
                <CardActionArea
                  onClick={() => navigate(item.path)}
                  sx={{
                    flexGrow: 1,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'stretch',
                    p: 0,
                  }}
                >
                  <CardContent
                    sx={{
                      flexGrow: 1,
                      textAlign: 'center',
                      py: { xs: 3, sm: 4 },
                      px: { xs: 2, sm: 3 },
                    }}
                  >
                    <Box
                      sx={{
                        fontSize: { xs: 56, sm: 64 },
                        color: (() => {
                          if (item.color === 'default') {
                            return theme.palette.text.primary;
                          }
                          const colorKey = item.color as 'primary' | 'secondary' | 'success' | 'info' | 'error' | 'warning';
                          return theme.palette[colorKey]?.main || theme.palette.primary.main;
                        })(),
                        mb: 2,
                        display: 'flex',
                        justifyContent: 'center',
                      }}
                    >
                      {item.icon}
                    </Box>
                    <Typography
                      variant="h5"
                      component="h2"
                      sx={{
                        fontWeight: 600,
                        mb: 1,
                        fontSize: { xs: '1.25rem', sm: '1.5rem' }
                      }}
                    >
                      {item.title}
                    </Typography>
                    <Typography
                      variant="body2"
                      color="text.secondary"
                      sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}
                    >
                      {item.description}
                    </Typography>
                  </CardContent>
                  <Box sx={{ p: { xs: 2, sm: 2.5 }, pt: 0 }}>
                    <Button
                      variant="contained"
                      color={item.color === 'default' ? 'primary' : (item.color as 'primary' | 'secondary' | 'success' | 'info')}
                      fullWidth
                      size="large"
                      sx={{
                        py: 1.5,
                        fontSize: { xs: '0.9375rem', sm: '1rem' },
                        fontWeight: 600,
                      }}
                    >
                      Acceder
                    </Button>
                  </Box>
                </CardActionArea>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Container>
    </>
  );
};


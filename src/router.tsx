import { createBrowserRouter } from 'react-router-dom';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { Home } from './pages/Home';
import { BuscarPedido } from './pages/BuscarPedido';
import { CrearBultos } from './pages/CrearBultos';
import { VerBultos } from './pages/VerBultos';
import { SubirFotos } from './pages/SubirFotos';
import { Firma } from './pages/Firma';
import { Finalizar } from './pages/Finalizar';
import { Escanear } from './pages/Escanear';
import { Dashboard } from './pages/Dashboard';
import { Configuracion } from './pages/Configuracion';
import { Reportes } from './pages/Reportes';
import { GestionEtiquetas } from './pages/GestionEtiquetas';
import { GestionRutas } from './pages/GestionRutas';
import { GestionVehiculosPersonas } from './pages/GestionVehiculosPersonas';
import { VistaRutaChofer } from './pages/VistaRutaChofer';
import { ProtectedRoute } from './components/ProtectedRoute';
import { App } from './App';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <App />,
    children: [
      {
        index: true,
        element: (
          <ProtectedRoute>
            <Home />
          </ProtectedRoute>
        ),
      },
      {
        path: 'login',
        element: <Login />,
      },
      {
        path: 'register',
        element: <Register />,
      },
      {
        path: 'buscar-pedido',
        element: (
          <ProtectedRoute>
            <BuscarPedido />
          </ProtectedRoute>
        ),
      },
      {
        path: 'escanear',
        element: (
          <ProtectedRoute>
            <Escanear />
          </ProtectedRoute>
        ),
      },
      {
        path: 'escanear/:id',
        element: (
          <ProtectedRoute>
            <Escanear />
          </ProtectedRoute>
        ),
      },
      {
        path: 'pedidos/:id/bultos/crear',
        element: (
          <ProtectedRoute>
            <CrearBultos />
          </ProtectedRoute>
        ),
      },
      {
        path: 'pedidos/:id/bultos',
        element: (
          <ProtectedRoute>
            <VerBultos />
          </ProtectedRoute>
        ),
      },
      {
        path: 'pedidos/:id/fotos',
        element: (
          <ProtectedRoute>
            <SubirFotos />
          </ProtectedRoute>
        ),
      },
      {
        path: 'pedidos/:id/firma',
        element: (
          <ProtectedRoute>
            <Firma />
          </ProtectedRoute>
        ),
      },
      {
        path: 'pedidos/:id/finalizar',
        element: (
          <ProtectedRoute>
            <Finalizar />
          </ProtectedRoute>
        ),
      },
      {
        path: 'dashboard',
        element: (
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        ),
      },
      {
        path: 'configuracion',
        element: (
          <ProtectedRoute>
            <Configuracion />
          </ProtectedRoute>
        ),
      },
      {
        path: 'reportes',
        element: (
          <ProtectedRoute>
            <Reportes />
          </ProtectedRoute>
        ),
      },
      {
        path: 'gestion-etiquetas',
        element: (
          <ProtectedRoute>
            <GestionEtiquetas />
          </ProtectedRoute>
        ),
      },
      {
        path: 'gestion-rutas',
        element: (
          <ProtectedRoute>
            <GestionRutas />
          </ProtectedRoute>
        ),
      },
      {
        path: 'gestion-vehiculos-personas',
        element: (
          <ProtectedRoute>
            <GestionVehiculosPersonas />
          </ProtectedRoute>
        ),
      },
      {
        path: 'ruta/:id/vista-chofer',
        element: (
          <ProtectedRoute>
            <VistaRutaChofer />
          </ProtectedRoute>
        ),
      },
    ],
  },
]);


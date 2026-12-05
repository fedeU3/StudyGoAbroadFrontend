import { Navigate, Route, Routes } from 'react-router';
import { Box, Button, CircularProgress } from '@mui/material';
import { EstadoError } from './components/Estados';
import AppLayout from './layouts/AppLayout';
import Login from './pages/Login';
import Inicio from './pages/Inicio';
import MiCuenta from './pages/MiCuenta';
import Pasajeros from './pages/Pasajeros';
import FormularioPasajero from './pages/Pasajeros/Formulario';
import FichaPasajero from './pages/Pasajeros/Ficha';
import Viajes from './pages/Viajes';
import NuevoViaje from './pages/Viajes/Nuevo';
import DetalleViaje from './pages/Viajes/Detalle';
import Programas from './pages/Programas';
import DetallePrograma from './pages/Programas/Detalle';
import Vuelos from './pages/Vuelos';
import Pagos from './pages/Pagos';
import Instituciones from './pages/Instituciones';
import DetalleInstitucion from './pages/Instituciones/Detalle';
import Pasaportes from './pages/Pasaportes';
import Administracion from './pages/Administracion';
import ImprimirFicha from './pages/Imprimir/Ficha';
import ImprimirRecibo from './pages/Imprimir/Recibo';
import ImprimirViaje from './pages/Imprimir/Viaje';
import { ROUTES } from './lib/constants/routes';
import { useAuthContext } from './lib/hooks/contextHooks/useAuthContext';

const Cargando = () => (
  <Box sx={{ minHeight: '100vh', display: 'grid', placeItems: 'center' }}>
    <CircularProgress />
  </Box>
);

/** Rutas con sesión. Mientras se piden los datos del usuario (/auth/me) se muestra un spinner. */
const PrivateRoute = ({ children }: { children: React.ReactNode }) => {
  const { hasToken, user, isLoadingUser, errorUser, reintentarUser, logout } = useAuthContext();
  if (!hasToken) return <Navigate to={ROUTES.login.path} replace />;
  if (errorUser)
    return (
      <Box sx={{ minHeight: '100vh', display: 'grid', placeItems: 'center', p: 2 }}>
        <Box sx={{ maxWidth: 520, width: '100%' }}>
          <EstadoError titulo="No pudimos conectarnos con el sistema" onRetry={reintentarUser} />
          <Box sx={{ textAlign: 'center', mt: 2 }}>
            <Button onClick={logout}>Volver a ingresar</Button>
          </Box>
        </Box>
      </Box>
    );
  if (isLoadingUser || !user) return <Cargando />;
  return <>{children}</>;
};

/** Pantallas solo para EDITOR: un LECTOR vuelve al inicio */
const SoloEditor = ({ children }: { children: React.ReactNode }) => {
  const { isEditor } = useAuthContext();
  return isEditor ? <>{children}</> : <Navigate to={ROUTES.inicio.path} replace />;
};

const RutaLogin = () => {
  const { hasToken } = useAuthContext();
  return hasToken ? <Navigate to={ROUTES.inicio.path} replace /> : <Login />;
};

function App() {
  return (
    <Routes>
      <Route path={ROUTES.login.path} element={<RutaLogin />} />

      <Route
        element={
          <PrivateRoute>
            <AppLayout />
          </PrivateRoute>
        }
      >
        <Route path={ROUTES.inicio.path} element={<Inicio />} />
        <Route path={ROUTES.miCuenta.path} element={<MiCuenta />} />
        <Route path={ROUTES.pasajeros.path} element={<Pasajeros />} />
        <Route path={ROUTES.pasajeroNuevo.path} element={<SoloEditor><FormularioPasajero /></SoloEditor>} />
        <Route path={ROUTES.pasajero.path} element={<FichaPasajero />} />
        <Route path={ROUTES.pasajeroEditar.path} element={<SoloEditor><FormularioPasajero /></SoloEditor>} />
        <Route path={ROUTES.programas.path} element={<Programas />} />
        <Route path={ROUTES.programa.path} element={<DetallePrograma />} />
        <Route path={ROUTES.viajes.path} element={<Viajes />} />
        <Route path={ROUTES.viajeNuevo.path} element={<SoloEditor><NuevoViaje /></SoloEditor>} />
        <Route path={ROUTES.viaje.path} element={<DetalleViaje />} />
        <Route path={ROUTES.vuelos.path} element={<Vuelos />} />
        <Route path={ROUTES.pagos.path} element={<Pagos />} />
        <Route path={ROUTES.instituciones.path} element={<Instituciones />} />
        <Route path={ROUTES.institucion.path} element={<DetalleInstitucion />} />
        <Route path={ROUTES.pasaportes.path} element={<Pasaportes />} />
        <Route path={ROUTES.administracion.path} element={<SoloEditor><Administracion /></SoloEditor>} />
      </Route>

      {/* Hojas para imprimir: sin menú ni barra superior */}
      <Route path={ROUTES.imprimirFicha.path} element={<PrivateRoute><ImprimirFicha /></PrivateRoute>} />
      <Route path={ROUTES.imprimirRecibo.path} element={<PrivateRoute><ImprimirRecibo /></PrivateRoute>} />
      <Route path={ROUTES.imprimirViaje.path} element={<PrivateRoute><ImprimirViaje /></PrivateRoute>} />

      <Route path="*" element={<Navigate to={ROUTES.inicio.path} replace />} />
    </Routes>
  );
}

export default App;

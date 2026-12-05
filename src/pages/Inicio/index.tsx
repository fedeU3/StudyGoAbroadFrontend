import { Box, ButtonBase, Card, Stack, Typography } from '@mui/material';
import FlightIcon from '@mui/icons-material/Flight';
import GroupOutlinedIcon from '@mui/icons-material/GroupOutlined';
import LuggageOutlinedIcon from '@mui/icons-material/LuggageOutlined';
import PaymentsOutlinedIcon from '@mui/icons-material/PaymentsOutlined';
import FlightOutlinedIcon from '@mui/icons-material/FlightOutlined';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import { SvgIconComponent } from '@mui/icons-material';
import dayjs from 'dayjs';
import { useNavigate } from 'react-router';
import BuscadorPasajero from '../../components/BuscadorPasajero';
import AvisoSoloLectura from '../../components/AvisoSoloLectura';
import { useAuthContext } from '../../lib/hooks/contextHooks/useAuthContext';
import { useDashboard } from '../../lib/hooks/useDashboard';
import { ROUTES, rutaPasajero } from '../../lib/constants/routes';
import { MENU } from '../../layouts/menu';
import { colorTokens } from '../../theme';
import { plural } from '../../lib/utils/format';

type Acceso = {
  titulo: string;
  texto: string;
  icon: SvgIconComponent;
  fondo: string;
  color: string;
  to: string;
};

const ACCESOS: Acceso[] = [
  {
    titulo: 'Nuevo pasajero',
    texto: 'Cargar los datos de un pasajero',
    icon: GroupOutlinedIcon,
    fondo: colorTokens.primary.light,
    color: colorTokens.primary.main,
    to: ROUTES.pasajeroNuevo.path,
  },
  {
    titulo: 'Nuevo viaje',
    texto: 'Armar un grupo con programa y vuelos',
    icon: LuggageOutlinedIcon,
    fondo: colorTokens.success.light,
    color: colorTokens.success.main,
    to: ROUTES.viajeNuevo.path,
  },
  {
    titulo: 'Registrar pago',
    texto: 'Anotar una cuota abonada',
    icon: PaymentsOutlinedIcon,
    fondo: colorTokens.warning.light,
    color: colorTokens.warning.main,
    to: ROUTES.pagos.path,
  },
  {
    titulo: 'Nuevo vuelo',
    texto: 'Cargar un vuelo nacional o internacional',
    icon: FlightOutlinedIcon,
    fondo: colorTokens.info.light,
    color: colorTokens.info.main,
    to: `${ROUTES.vuelos.path}?nuevo=1`,
  },
];

/** A3 */
const Inicio = () => {
  const navigate = useNavigate();
  const { user, isEditor } = useAuthContext();
  const { dashboard } = useDashboard();
  const fecha = dayjs().format('dddd D [de] MMMM [de] YYYY');

  const subtitulos: Record<string, string> = {
    Pasajeros: dashboard ? `${dashboard.pasajerosActivos} activos` : 'Activos',
    Programas: dashboard ? plural(dashboard.programasDisponibles, 'programa') : 'Programas',
    Viajes: 'Asignaciones',
    Vuelos: 'Nacionales e internacionales',
    Pagos: 'Cuotas y saldos',
    Instituciones: 'Colegios e institutos',
    Pasaportes: 'Vencimientos',
    Administración: 'Usuarios y aeropuertos',
  };

  return (
    <>
      <Card
        sx={{
          bgcolor: colorTokens.primary.light,
          borderColor: colorTokens.primary.mid,
          p: { xs: 3, md: '36px 40px' },
        }}
      >
        <Stack direction="row" alignItems="center" justifyContent="space-between" gap={3}>
          <Box>
            <Typography sx={{ fontSize: 14, fontWeight: 500, color: 'primary.main' }}>
              {fecha.charAt(0).toUpperCase() + fecha.slice(1)}
            </Typography>
            <Typography variant="h1" sx={{ mt: 1 }}>
              Hola, {user?.usuario}
            </Typography>
            <Typography sx={{ fontSize: 16, color: 'text.secondary', mt: 1 }}>¿Qué querés hacer hoy?</Typography>
          </Box>
          <Box
            sx={{
              width: 80,
              height: 80,
              borderRadius: '50%',
              bgcolor: 'primary.main',
              display: { xs: 'none', sm: 'grid' },
              placeItems: 'center',
              flexShrink: 0,
            }}
          >
            <FlightIcon sx={{ color: '#fff', fontSize: 40, transform: 'rotate(45deg)' }} />
          </Box>
        </Stack>
      </Card>

      <AvisoSoloLectura />

      <Stack gap={1.5}>
        <Typography variant="h4" component="h2">
          Buscar un pasajero
        </Typography>
        <Card sx={{ p: 2.5 }}>
          <BuscadorPasajero onChange={(p) => p && navigate(rutaPasajero(p.idPasajero))} />
        </Card>
      </Stack>

      {isEditor && (
        <Stack gap={1.5}>
          <Typography variant="h4" component="h2">
            Accesos rápidos
          </Typography>
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', lg: 'repeat(4, 1fr)' },
              gap: 2,
            }}
          >
            {ACCESOS.map((a) => (
              <Card key={a.titulo} sx={{ '&:hover': { borderColor: colorTokens.primary.mid } }}>
                <ButtonBase
                  onClick={() => navigate(a.to)}
                  sx={{ p: 2.5, width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 1.5, textAlign: 'left' }}
                >
                  <Box sx={{ width: 44, height: 44, borderRadius: '10px', bgcolor: a.fondo, display: 'grid', placeItems: 'center' }}>
                    <a.icon sx={{ color: a.color }} />
                  </Box>
                  <Box>
                    <Typography sx={{ fontSize: 16, fontWeight: 600 }}>{a.titulo}</Typography>
                    <Typography sx={{ fontSize: 13, color: 'text.secondary', mt: 0.5 }}>{a.texto}</Typography>
                  </Box>
                  <Stack direction="row" alignItems="center" sx={{ color: 'primary.main', fontSize: 14, fontWeight: 600 }}>
                    Empezar <ChevronRightIcon sx={{ fontSize: 18 }} />
                  </Stack>
                </ButtonBase>
              </Card>
            ))}
          </Box>
        </Stack>
      )}

      <Stack gap={1.5}>
        <Typography variant="h4" component="h2">
          Ir a una sección
        </Typography>
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr 1fr', lg: 'repeat(4, 1fr)' },
            gap: 2,
          }}
        >
          {MENU.slice(1)
            .filter((i) => !i.soloEditor || isEditor)
            .map((item) => (
              <Card key={item.path} sx={{ '&:hover': { borderColor: colorTokens.primary.mid } }}>
                <ButtonBase
                  onClick={() => navigate(item.path)}
                  sx={{ p: 2, width: '100%', justifyContent: 'flex-start', gap: 1.5, textAlign: 'left' }}
                >
                  <Box
                    sx={{
                      width: 40,
                      height: 40,
                      borderRadius: '8px',
                      bgcolor: colorTokens.primary.light,
                      display: 'grid',
                      placeItems: 'center',
                      flexShrink: 0,
                    }}
                  >
                    <item.icon sx={{ color: 'primary.main', fontSize: 22 }} />
                  </Box>
                  <Box minWidth={0}>
                    <Typography sx={{ fontSize: 14, fontWeight: 600 }}>{item.label}</Typography>
                    <Typography sx={{ fontSize: 12, color: 'text.secondary', mt: 0.25 }} noWrap>
                      {subtitulos[item.label]}
                    </Typography>
                  </Box>
                </ButtonBase>
              </Card>
            ))}
        </Box>
      </Stack>
    </>
  );
};

export default Inicio;

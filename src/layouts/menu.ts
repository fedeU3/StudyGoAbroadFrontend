import HomeOutlinedIcon from '@mui/icons-material/HomeOutlined';
import GroupOutlinedIcon from '@mui/icons-material/GroupOutlined';
import SchoolOutlinedIcon from '@mui/icons-material/SchoolOutlined';
import LuggageOutlinedIcon from '@mui/icons-material/LuggageOutlined';
import FlightOutlinedIcon from '@mui/icons-material/FlightOutlined';
import PaymentsOutlinedIcon from '@mui/icons-material/PaymentsOutlined';
import AccountBalanceOutlinedIcon from '@mui/icons-material/AccountBalanceOutlined';
import BadgeOutlinedIcon from '@mui/icons-material/BadgeOutlined';
import TuneOutlinedIcon from '@mui/icons-material/TuneOutlined';
import { SvgIconComponent } from '@mui/icons-material';
import { ROUTES } from '../lib/constants/routes';

export type ItemMenu = { label: string; path: string; icon: SvgIconComponent; soloEditor?: boolean };

export const MENU: ItemMenu[] = [
  { label: 'Inicio', path: ROUTES.inicio.path, icon: HomeOutlinedIcon },
  { label: 'Pasajeros', path: ROUTES.pasajeros.path, icon: GroupOutlinedIcon },
  { label: 'Programas', path: ROUTES.programas.path, icon: SchoolOutlinedIcon },
  { label: 'Viajes', path: ROUTES.viajes.path, icon: LuggageOutlinedIcon },
  { label: 'Vuelos', path: ROUTES.vuelos.path, icon: FlightOutlinedIcon },
  { label: 'Pagos', path: ROUTES.pagos.path, icon: PaymentsOutlinedIcon },
  { label: 'Instituciones', path: ROUTES.instituciones.path, icon: AccountBalanceOutlinedIcon },
  { label: 'Pasaportes', path: ROUTES.pasaportes.path, icon: BadgeOutlinedIcon },
  { label: 'Administración', path: ROUTES.administracion.path, icon: TuneOutlinedIcon, soloEditor: true },
];

/** Ítem del menú que corresponde a una ruta (por prefijo) */
export const itemActivo = (pathname: string) =>
  pathname === '/'
    ? MENU[0]
    : MENU.slice(1).find((i) => pathname === i.path || pathname.startsWith(`${i.path}/`));

/** Título de la barra superior según la ruta */
export const tituloDeRuta = (pathname: string) => {
  if (pathname === ROUTES.miCuenta.path) return ROUTES.miCuenta.title;
  if (pathname === ROUTES.pasajeroNuevo.path) return ROUTES.pasajeroNuevo.title;
  if (pathname === ROUTES.viajeNuevo.path) return ROUTES.viajeNuevo.title;
  if (/^\/pasajeros\/\d+/.test(pathname)) return 'Ficha del pasajero';
  return itemActivo(pathname)?.label ?? 'StudyGoAbroad';
};

import { useState } from 'react';
import {
  AppBar,
  Avatar,
  Box,
  Button,
  Divider,
  Drawer,
  IconButton,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Stack,
  Toolbar,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import CloseIcon from '@mui/icons-material/Close';
import LogoutIcon from '@mui/icons-material/Logout';
import { Link as RouterLink, Outlet, useLocation, useNavigate } from 'react-router';
import logo from '../assets/logo.png';
import { colorTokens } from '../theme';
import { MENU, itemActivo, tituloDeRuta } from './menu';
import { useAuthContext } from '../lib/hooks/contextHooks/useAuthContext';
import { ROUTES } from '../lib/constants/routes';

const ANCHO_SIDEBAR = 240;

const ListaMenu = ({ onNavegar }: { onNavegar?: () => void }) => {
  const { pathname } = useLocation();
  const { isEditor, logout } = useAuthContext();
  const activo = itemActivo(pathname);
  return (
    <Stack sx={{ p: '12px 8px', gap: '2px', flex: 1 }}>
      <List disablePadding sx={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
        {MENU.filter((i) => !i.soloEditor || isEditor).map((item) => (
          <ListItemButton
            key={item.path}
            component={RouterLink}
            to={item.path}
            selected={activo?.path === item.path}
            onClick={onNavegar}
          >
            <ListItemIcon>
              <item.icon sx={{ fontSize: 20 }} />
            </ListItemIcon>
            <ListItemText primary={item.label} />
          </ListItemButton>
        ))}
      </List>
      <Box flex={1} />
      <Divider sx={{ borderColor: colorTokens.sidebar.border, my: 1 }} />
      <ListItemButton onClick={logout}>
        <ListItemIcon>
          <LogoutIcon sx={{ fontSize: 20 }} />
        </ListItemIcon>
        <ListItemText primary="Salir" />
      </ListItemButton>
    </Stack>
  );
};

const AppLayout = () => {
  const theme = useTheme();
  const mobile = useMediaQuery(theme.breakpoints.down('md'));
  const [abierto, setAbierto] = useState(false);
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuthContext();
  const titulo = tituloDeRuta(pathname);
  const inicial = user?.usuario?.[0]?.toUpperCase() ?? '?';
  // En el celular, las pantallas de detalle muestran "volver" en lugar del menú
  const esDetalle = pathname.split('/').filter(Boolean).length > 1;

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: 'background.default' }}>
      <AppBar position="fixed" sx={{ zIndex: (t) => t.zIndex.drawer + 1 }}>
        <Toolbar sx={{ minHeight: { xs: 56, md: 64 }, px: { xs: 1, md: 2.5 }, gap: 1.5 }}>
          {mobile ? (
            <IconButton
              sx={{ color: '#fff' }}
              onClick={() => (esDetalle ? navigate(-1) : setAbierto(true))}
              aria-label={esDetalle ? 'Volver' : 'Abrir menú'}
            >
              {esDetalle ? <ArrowBackIcon /> : <MenuIcon />}
            </IconButton>
          ) : (
            <Box
              component="img"
              src={logo}
              alt="StudyGoAbroad"
              sx={{ width: 32, height: 32, borderRadius: '50%', bgcolor: '#fff' }}
            />
          )}
          <Typography sx={{ fontSize: 16, fontWeight: 600, flex: 1 }} noWrap>
            {titulo}
          </Typography>
          {!mobile && (
            <Stack direction="row" alignItems="center" gap={1.5}>
              <Stack
                direction="row"
                alignItems="center"
                gap={1.25}
                component={RouterLink}
                to={ROUTES.miCuenta.path}
                sx={{ textDecoration: 'none' }}
              >
                <Avatar
                  sx={{ width: 32, height: 32, bgcolor: colorTokens.accent.main, fontSize: 14, fontWeight: 600 }}
                >
                  {inicial}
                </Avatar>
                <Typography sx={{ fontSize: 14, color: `${colorTokens.sidebar.userText} !important` }}>
                  {user?.usuario}
                </Typography>
              </Stack>
              <Button
                variant="outlined"
                onClick={logout}
                sx={{
                  bgcolor: 'transparent',
                  color: '#fff',
                  borderColor: colorTokens.sidebar.outlinedBorder,
                  fontSize: 12,
                  py: '5px',
                  px: 1.5,
                  '&:hover': { bgcolor: colorTokens.sidebar.activeItem, borderColor: colorTokens.sidebar.outlinedBorder },
                }}
              >
                Salir
              </Button>
            </Stack>
          )}
        </Toolbar>
      </AppBar>

      {mobile ? (
        <Drawer open={abierto} onClose={() => setAbierto(false)} PaperProps={{ sx: { width: 288 } }}>
          <Stack direction="row" alignItems="center" gap={1.5} sx={{ p: 2 }}>
            <Box component="img" src={logo} alt="" sx={{ width: 36, height: 36, borderRadius: '50%', bgcolor: '#fff' }} />
            <Typography sx={{ color: '#fff', fontWeight: 700, fontSize: 16, flex: 1 }}>StudyGoAbroad</Typography>
            <IconButton onClick={() => setAbierto(false)} sx={{ color: '#fff' }}>
              <CloseIcon />
            </IconButton>
          </Stack>
          <Stack
            direction="row"
            alignItems="center"
            gap={1.5}
            component={RouterLink}
            to={ROUTES.miCuenta.path}
            onClick={() => setAbierto(false)}
            sx={{ mx: 1, p: 1.5, borderRadius: '8px', bgcolor: colorTokens.sidebar.activeItem, textDecoration: 'none' }}
          >
            <Avatar sx={{ width: 36, height: 36, bgcolor: colorTokens.accent.main, fontSize: 14, fontWeight: 600 }}>
              {inicial}
            </Avatar>
            <Box>
              <Typography sx={{ color: '#fff !important', fontWeight: 600, fontSize: 14 }}>{user?.usuario}</Typography>
              <Typography sx={{ color: `${colorTokens.sidebar.userText} !important`, fontSize: 12 }}>
                {user?.rol === 'EDITOR' ? 'Editor' : 'Lector'}
              </Typography>
            </Box>
          </Stack>
          <ListaMenu onNavegar={() => setAbierto(false)} />
        </Drawer>
      ) : (
        <Drawer
          variant="permanent"
          sx={{ width: ANCHO_SIDEBAR, flexShrink: 0 }}
          PaperProps={{ sx: { width: ANCHO_SIDEBAR, boxSizing: 'border-box' } }}
        >
          <Toolbar sx={{ minHeight: 64 }} />
          <ListaMenu />
        </Drawer>
      )}

      <Box component="main" sx={{ flex: 1, minWidth: 0 }}>
        <Toolbar sx={{ minHeight: { xs: 56, md: 64 } }} />
        <Stack sx={{ p: { xs: 2, md: 4 }, gap: 3, maxWidth: 1440, mx: 'auto' }}>
          <Outlet />
        </Stack>
      </Box>
    </Box>
  );
};

export default AppLayout;

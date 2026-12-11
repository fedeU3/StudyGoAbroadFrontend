import { useState } from 'react';
import {
  Box,
  Button,
  Card,
  FormControlLabel,
  IconButton,
  InputAdornment,
  Menu,
  MenuItem,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import SearchIcon from '@mui/icons-material/Search';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import AccountBalanceOutlinedIcon from '@mui/icons-material/AccountBalanceOutlined';
import { useNavigate } from 'react-router';
import EncabezadoPagina from '../../components/EncabezadoPagina';
import AvisoSoloLectura from '../../components/AvisoSoloLectura';
import DialogoConfirmar from '../../components/DialogoConfirmar';
import { EstadoError, EstadoVacio, FilasSkeleton } from '../../components/Estados';
import DialogoInstitucion from './DialogoInstitucion';
import { useEditarInstitucion, useInstituciones } from '../../lib/hooks/useInstituciones';
import { useCiudades, usePaises, useProvincias } from '../../lib/hooks/useCatalogos';
import { useDebounce } from '../../lib/hooks/useDebounce';
import { useAuthContext } from '../../lib/hooks/contextHooks/useAuthContext';
import { useViewContext } from '../../lib/hooks/contextHooks/useViewContext';
import { IInstitucionResponse } from '../../lib/responses/instituciones';
import { rutaInstitucion } from '../../lib/constants/routes';
import { plural } from '../../lib/utils/format';
import { mensajeDeError } from '../../lib/utils/errors';
import { colorTokens } from '../../theme';

/** I1 */
const Instituciones = () => {
  const navigate = useNavigate();
  const { isEditor } = useAuthContext();
  const { notification } = useViewContext();
  const [search, setSearch] = useState('');
  const [incluirBajas, setIncluirBajas] = useState(false);
  const [dialogo, setDialogo] = useState<IInstitucionResponse | null | undefined>(undefined);
  const [menu, setMenu] = useState<{ el: HTMLElement; i: IInstitucionResponse } | null>(null);
  const [baja, setBaja] = useState<IInstitucionResponse | null>(null);
  const searchD = useDebounce(search.trim());
  const { instituciones, isLoading, error, refetch } = useInstituciones({ search: searchD || undefined, incluirBajas: incluirBajas || undefined });
  const { paises } = usePaises();
  const { provincias } = useProvincias();
  const { ciudades } = useCiudades();
  const editar = useEditarInstitucion();

  const cambiarEstado = (i: IInstitucionResponse, estado: 'A' | 'B') =>
    editar.mutate(
      { id: i.idInstitucion, data: { estado } },
      {
        onSuccess: () => {
          notification.show({ content: estado === 'B' ? `${i.institucion} quedó dada de baja` : `${i.institucion} está activa de nuevo`, severity: 'success' });
          setBaja(null);
        },
        onError: (e) => notification.show({ content: mensajeDeError(e), severity: 'error' }),
      },
    );

  return (
    <>
      <EncabezadoPagina
        title="Instituciones"
        subtitle={isLoading ? 'Cargando instituciones…' : `${plural(instituciones.length, 'institución', 'instituciones')}: colegios e institutos de los pasajeros`}
        acciones={isEditor && <Button variant="contained" startIcon={<AddIcon />} onClick={() => setDialogo(null)}>Nueva institución</Button>}
      />
      <AvisoSoloLectura />
      <Card sx={{ p: '20px 16px 16px' }}>
        <Box sx={{ display: 'grid', gap: 1.5, gridTemplateColumns: { xs: '1fr', md: '1fr auto' }, alignItems: 'center' }}>
          <TextField label="Buscar" placeholder="Nombre de la institución" value={search} onChange={(e) => setSearch(e.target.value)}
            slotProps={{ inputLabel: { shrink: true }, input: { startAdornment: <InputAdornment position="start"><SearchIcon sx={{ fontSize: 20 }} /></InputAdornment> } }} />
          <FormControlLabel control={<Switch checked={incluirBajas} onChange={(e) => setIncluirBajas(e.target.checked)} />} label="Mostrar dados de baja" />
        </Box>
      </Card>

      {error ? (
        <EstadoError titulo="No pudimos cargar las instituciones" onRetry={() => refetch()} />
      ) : (
        <Card sx={{ overflow: 'hidden' }}>
          {isLoading ? (
            <FilasSkeleton columnas={6} avatar={false} />
          ) : instituciones.length === 0 ? (
            searchD ? (
              <EstadoVacio titulo={`No encontramos instituciones con “${searchD}”`} texto="Revisá cómo está escrito."
                accion={<Button variant="outlined" onClick={() => setSearch('')}>Limpiar búsqueda</Button>} />
            ) : (
              <EstadoVacio icono={<AccountBalanceOutlinedIcon sx={{ fontSize: 28 }} />} titulo="No hay instituciones cargadas" />
            )
          ) : (
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Institución</TableCell>
                    <TableCell>País</TableCell>
                    <TableCell>Provincia</TableCell>
                    <TableCell>Ciudad</TableCell>
                    <TableCell>Contacto</TableCell>
                    <TableCell />
                  </TableRow>
                </TableHead>
                <TableBody>
                  {instituciones.map((i) => (
                    <TableRow key={i.idInstitucion} hover sx={{ cursor: 'pointer', opacity: i.estado === 'B' ? 0.6 : 1 }} onClick={() => navigate(rutaInstitucion(i.idInstitucion))}>
                      <TableCell>
                        <Typography sx={{ fontSize: 14, fontWeight: 600 }}>{i.institucion}</Typography>
                        {i.cuit && <Typography sx={{ fontSize: 12, color: 'text.secondary' }}>CUIT {i.cuit}</Typography>}
                        {i.estado === 'B' && <Typography sx={{ fontSize: 12, color: 'text.secondary' }}>Dada de baja</Typography>}
                      </TableCell>
                      <TableCell>{paises.find((p) => p.idPais === i.idPais)?.pais ?? '—'}</TableCell>
                      <TableCell>{provincias.find((p) => p.idProvincia === i.idProvincia)?.provincia ?? '—'}</TableCell>
                      <TableCell>{ciudades.find((c) => c.idCiudad === i.idCiudad && (c.idProvincia === undefined || c.idProvincia === i.idProvincia))?.ciudad ?? '—'}</TableCell>
                      <TableCell>
                        {i.personaContacto || i.email || i.telefono ? (
                          <>
                            <Typography sx={{ fontSize: 14 }}>{i.personaContacto ?? '—'}</Typography>
                            <Typography sx={{ fontSize: 12, color: 'text.secondary' }}>
                              {[i.email, i.telefono].filter(Boolean).join(' · ')}
                            </Typography>
                          </>
                        ) : (
                          <Typography sx={{ fontSize: 13, color: colorTokens.text.muted }}>Sin cargar</Typography>
                        )}
                      </TableCell>
                      <TableCell align="right" sx={{ whiteSpace: 'nowrap' }} onClick={(e) => e.stopPropagation()}>
                        {isEditor ? (
                          <>
                            <IconButton size="small" onClick={() => setDialogo(i)}><EditOutlinedIcon fontSize="small" /></IconButton>
                            <IconButton size="small" onClick={(e) => setMenu({ el: e.currentTarget, i })}><MoreVertIcon fontSize="small" /></IconButton>
                          </>
                        ) : (
                          <ChevronRightIcon sx={{ color: colorTokens.text.muted }} />
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </Card>
      )}

      <Menu anchorEl={menu?.el} open={!!menu} onClose={() => setMenu(null)}>
        <MenuItem onClick={() => { navigate(rutaInstitucion(menu!.i.idInstitucion)); setMenu(null); }}>Ver pasajeros</MenuItem>
        {menu?.i.estado === 'A' ? (
          <MenuItem sx={{ color: 'error.main' }} onClick={() => { setBaja(menu.i); setMenu(null); }}>Dar de baja</MenuItem>
        ) : (
          <MenuItem onClick={() => { cambiarEstado(menu!.i, 'A'); setMenu(null); }}>Reactivar</MenuItem>
        )}
      </Menu>
      <DialogoInstitucion open={dialogo !== undefined} onClose={() => setDialogo(undefined)} institucion={dialogo} />
      <DialogoConfirmar
        open={!!baja}
        onClose={() => setBaja(null)}
        title={`¿Dar de baja ${baja?.institucion ?? ''}?`}
        texto="Va a dejar de aparecer en los listados y no se va a poder elegir para nuevos pasajeros. Sus pasajeros se conservan."
        nota="Para volver a encontrarla, activá “Mostrar dados de baja”."
        confirmar="Dar de baja"
        loading={editar.isPending}
        onConfirm={() => baja && cambiarEstado(baja, 'B')}
      />
    </>
  );
};

export default Instituciones;

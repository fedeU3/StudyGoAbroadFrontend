import { useMemo, useState } from 'react';
import {
  Box,
  Button,
  Card,
  Chip,
  FormControlLabel,
  IconButton,
  InputAdornment,
  ListItemIcon,
  Menu,
  MenuItem,
  Stack,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Tooltip,
  Typography,
  alpha,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import SearchIcon from '@mui/icons-material/Search';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import RadioButtonUncheckedIcon from '@mui/icons-material/RadioButtonUnchecked';
import CalendarMonthOutlinedIcon from '@mui/icons-material/CalendarMonthOutlined';
import { DatePicker } from '@mui/x-date-pickers';
import dayjs from 'dayjs';
import { useNavigate } from 'react-router';
import EncabezadoPagina from '../../components/EncabezadoPagina';
import CeldaPersona from '../../components/CeldaPersona';
import Paginacion from '../../components/Paginacion';
import AvisoSoloLectura from '../../components/AvisoSoloLectura';
import TarjetaEstadistica from '../../components/TarjetaEstadistica';
import { EstadoError, EstadoVacio, FilasSkeleton } from '../../components/Estados';
import { ChipCuota, ChipMorosidad } from '../../components/Chips';
import DialogoBajaPasajero from './components/DialogoBajaPasajero';
import { usePasajeros } from '../../lib/hooks/usePasajeros';
import { useInstituciones } from '../../lib/hooks/useInstituciones';
import { useProvincias } from '../../lib/hooks/useCatalogos';
import { useDebounce } from '../../lib/hooks/useDebounce';
import { useAuthContext } from '../../lib/hooks/contextHooks/useAuthContext';
import { ROUTES, rutaPasajero, rutaPasajeroEditar } from '../../lib/constants/routes';
import { ETIQUETAS_CAMPOS, TIPOS_AUTORIZACION } from '../../lib/constants/negocio';
import { IPasajeroResponse } from '../../lib/responses/pasajeros';
import { EstadoInfo } from '../../lib/responses/comunes';
import { formatDni, formatMonto, plural } from '../../lib/utils/format';
import { colorTokens } from '../../theme';

const COLOR_INFO: Record<EstadoInfo, { fondo: string; borde: string }> = {
  COMPLETA: { fondo: colorTokens.success.light, borde: colorTokens.success.main },
  BASICA: { fondo: colorTokens.warning.light, borde: colorTokens.warning.main },
  INCOMPLETA: { fondo: colorTokens.error.light, borde: colorTokens.error.main },
};

const OPCIONES_DATOS: { value: string; label: string; colores: EstadoInfo[] }[] = [
  { value: '', label: 'Todos', colores: [] },
  { value: 'BASICA,INCOMPLETA', label: 'Datos incompletos', colores: ['BASICA', 'INCOMPLETA'] },
  { value: 'BASICA', label: 'Solo básicos', colores: ['BASICA'] },
  { value: 'INCOMPLETA', label: 'Solo incompletos', colores: ['INCOMPLETA'] },
  { value: 'COMPLETA', label: 'Completos', colores: ['COMPLETA'] },
];

const OPCIONES_MOROSIDAD = [
  { value: '', label: 'Todas' },
  { value: 'AL_DIA', label: 'Al día' },
  { value: 'AMARILLO,ROJO', label: 'Con cuotas adeudadas' },
  { value: 'AMARILLO', label: 'Deben de 1 a 3 meses' },
  { value: 'ROJO', label: 'Deben 4 meses o más' },
];

const Cuadrado = ({ color }: { color: string }) => (
  <Box component="span" sx={{ width: 12, height: 12, borderRadius: '3px', bgcolor: color, display: 'inline-block', flexShrink: 0 }} />
);

const Hecho = ({ hecho, texto }: { hecho: boolean; texto?: string | null }) => (
  <Stack direction="row" alignItems="center" gap={0.75}>
    {hecho ? (
      <CheckCircleIcon sx={{ fontSize: 18, color: colorTokens.success.main }} />
    ) : (
      <RadioButtonUncheckedIcon sx={{ fontSize: 18, color: colorTokens.grey[300] }} />
    )}
    {texto !== undefined && (
      <Typography sx={{ fontSize: 13 }} noWrap>
        {texto || '—'}
      </Typography>
    )}
  </Stack>
);

const tooltipFaltantes = (p: IPasajeroResponse) => {
  if (!p.estadoInfo || p.estadoInfo === 'COMPLETA') return '';
  const faltan = (p.camposFaltantes ?? []).map((c) => ETIQUETAS_CAMPOS[c] ?? c);
  return (
    <Box>
      <b>{p.estadoInfo === 'BASICA' ? 'Datos básicos completos. Falta:' : 'Datos incompletos. Falta:'}</b>
      {faltan.map((f) => (
        <div key={f}>• {f}</div>
      ))}
    </Box>
  );
};

/** P1 / P1b / P1c / P2 / E1 / E2 / E3 */
const Pasajeros = () => {
  const navigate = useNavigate();
  const { isEditor } = useAuthContext();
  const [search, setSearch] = useState('');
  const [idInstitucion, setIdInstitucion] = useState('');
  const [idProvincia, setIdProvincia] = useState('');
  const [incluirBajas, setIncluirBajas] = useState(false);
  const [morosidad, setMorosidad] = useState('');
  const [estadoInfo, setEstadoInfo] = useState('');
  const [mes, setMes] = useState<string>('');
  const [soloPendientes, setSoloPendientes] = useState(false);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [menu, setMenu] = useState<{ el: HTMLElement; p: IPasajeroResponse } | null>(null);
  const [baja, setBaja] = useState<IPasajeroResponse | null>(null);

  const searchDemorado = useDebounce(search.trim());
  const params = useMemo(
    () => ({
      search: searchDemorado || undefined,
      idInstitucion: idInstitucion ? Number(idInstitucion) : undefined,
      idProvincia: idProvincia ? Number(idProvincia) : undefined,
      incluirBajas: incluirBajas || undefined,
      alertaMorosidad: morosidad || undefined,
      estadoInfo: estadoInfo || undefined,
      mesVencimiento: mes || undefined,
      soloPendientes: (mes && soloPendientes) || undefined,
      page,
      limit,
    }),
    [searchDemorado, idInstitucion, idProvincia, incluirBajas, morosidad, estadoInfo, mes, soloPendientes, page, limit],
  );
  const { pasajeros, total, totalMes, isLoading, isFetching, error, refetch } = usePasajeros(params);
  const { instituciones } = useInstituciones();
  const { provincias } = useProvincias();
  const nombreProvincia = (id: number) => provincias.find((p) => p.idProvincia === id)?.provincia;

  const cambiar = <T,>(setter: (v: T) => void) => (v: T) => {
    setter(v);
    setPage(1);
  };

  const mesTexto = mes ? dayjs(`${mes}-01`).format('MMMM [de] YYYY') : '';
  const subtitulo = isLoading
    ? 'Cargando pasajeros…'
    : mes
      ? `${plural(total, 'pasajero')} con cuotas que vencen en ${mesTexto}`
      : `${plural(total, incluirBajas ? 'pasajero' : 'pasajero activo', incluirBajas ? 'pasajeros' : 'pasajeros activos')}`;

  return (
    <>
      <EncabezadoPagina
        title="Pasajeros"
        subtitle={subtitulo}
        acciones={
          isEditor && (
            <Button variant="contained" startIcon={<AddIcon />} onClick={() => navigate(ROUTES.pasajeroNuevo.path)}>
              Nuevo pasajero
            </Button>
          )
        }
      />
      <AvisoSoloLectura />

      <Card sx={{ p: '20px 16px 16px', display: 'flex', flexDirection: 'column', gap: 1.5 }}>
        <Box sx={{ display: 'grid', gap: 1.5, gridTemplateColumns: { xs: '1fr', md: '2fr 1fr 1fr auto' }, alignItems: 'center' }}>
          <TextField
            label="Buscar"
            placeholder="Apellido, nombres, DNI o email"
            value={search}
            onChange={(e) => cambiar(setSearch)(e.target.value)}
            slotProps={{
              inputLabel: { shrink: true },
              input: { startAdornment: <InputAdornment position="start"><SearchIcon sx={{ fontSize: 20 }} /></InputAdornment> },
            }}
          />
          <TextField select label="Institución" value={idInstitucion} onChange={(e) => cambiar(setIdInstitucion)(e.target.value)}
            slotProps={{ inputLabel: { shrink: true }, select: { displayEmpty: true } }}>
            <MenuItem value="">Todas</MenuItem>
            {instituciones.map((i) => (
              <MenuItem key={i.idInstitucion} value={String(i.idInstitucion)}>{i.institucion}</MenuItem>
            ))}
          </TextField>
          <TextField select label="Provincia" value={idProvincia} onChange={(e) => cambiar(setIdProvincia)(e.target.value)}
            slotProps={{ inputLabel: { shrink: true }, select: { displayEmpty: true } }}>
            <MenuItem value="">Todas</MenuItem>
            {provincias.map((p) => (
              <MenuItem key={p.idProvincia} value={String(p.idProvincia)}>{p.provincia}</MenuItem>
            ))}
          </TextField>
          <FormControlLabel
            control={<Switch checked={incluirBajas} onChange={(e) => cambiar(setIncluirBajas)(e.target.checked)} />}
            label="Mostrar dados de baja"
          />
        </Box>
        <Box sx={{ display: 'grid', gap: 1.5, gridTemplateColumns: { xs: '1fr', md: '1fr 1fr 1fr auto' }, alignItems: 'center' }}>
          <TextField select label="Morosidad" value={morosidad} onChange={(e) => cambiar(setMorosidad)(e.target.value)}
            slotProps={{ inputLabel: { shrink: true }, select: { displayEmpty: true } }}>
            {OPCIONES_MOROSIDAD.map((o) => (
              <MenuItem key={o.value} value={o.value}>{o.label}</MenuItem>
            ))}
          </TextField>
          <TextField
            select
            label="Datos"
            value={estadoInfo}
            onChange={(e) => cambiar(setEstadoInfo)(e.target.value)}
            slotProps={{
              inputLabel: { shrink: true },
              select: {
                displayEmpty: true,
                renderValue: (v) => OPCIONES_DATOS.find((o) => o.value === v)?.label,
              },
            }}
          >
            {OPCIONES_DATOS.map((o) => (
              <MenuItem key={o.value} value={o.value} sx={{ gap: 1.25 }}>
                <Stack direction="row" gap={0.5} sx={{ width: 28 }}>
                  {o.colores.map((c) => <Cuadrado key={c} color={COLOR_INFO[c].borde} />)}
                </Stack>
                {o.label}
                {!o.value && <Typography component="span" sx={{ fontSize: 13, color: 'text.secondary' }}>(sin filtro)</Typography>}
              </MenuItem>
            ))}
          </TextField>
          <DatePicker
            label="Vencen en (mes)"
            views={['year', 'month']}
            openTo="month"
            value={mes ? dayjs(`${mes}-01`) : null}
            onChange={(d) => cambiar(setMes)(d && d.isValid() ? d.format('YYYY-MM') : '')}
            format="MMMM YYYY"
            slots={{ openPickerIcon: CalendarMonthOutlinedIcon }}
            slotProps={{
              textField: { placeholder: 'Todos los meses', InputLabelProps: { shrink: true } },
              field: { clearable: true, onClear: () => cambiar(setMes)('') },
            }}
          />
          <FormControlLabel
            disabled={!mes}
            control={<Switch checked={soloPendientes} onChange={(e) => cambiar(setSoloPendientes)(e.target.checked)} />}
            label="Solo pendientes"
          />
        </Box>
      </Card>

      {mes && totalMes && (
        <Stack direction={{ xs: 'column', md: 'row' }} gap={2}>
          <TarjetaEstadistica label={`Esperado en ${dayjs(`${mes}-01`).format('MMMM')}`} value={formatMonto(totalMes.esperado)} sub="Suma de las cuotas del mes" />
          <TarjetaEstadistica label="Cobrado" tono="success" value={formatMonto(totalMes.cobrado)} sub="Pagos aplicados a esas cuotas" colorValor={colorTokens.success.main} />
          <TarjetaEstadistica label="Pendiente" tono="warning" value={formatMonto(totalMes.pendiente)} sub="Falta cobrar" colorValor={colorTokens.warning.dark} />
        </Stack>
      )}

      {!mes && (
        <Stack direction="row" alignItems="center" gap={2} flexWrap="wrap" sx={{ fontSize: 13 }}>
          <Typography sx={{ fontSize: 13, fontWeight: 600 }}>Datos del pasajero:</Typography>
          {(
            [
              ['COMPLETA', 'Completa', 'todos los datos cargados'],
              ['BASICA', 'Básica', 'tiene ETA, autorización, asistencia, pasaporte y 2 contactos, pero falta otro dato'],
              ['INCOMPLETA', 'Incompleta', 'le falta alguno de esos datos básicos'],
            ] as const
          ).map(([k, t, d]) => (
            <Stack key={k} direction="row" alignItems="center" gap={0.75}>
              <Cuadrado color={COLOR_INFO[k].borde} />
              <Typography sx={{ fontSize: 13 }}>
                <b>{t}</b>: {d}
              </Typography>
            </Stack>
          ))}
          <Typography sx={{ fontSize: 12, color: colorTokens.text.muted }}>
            Pasá el mouse por una fila para ver qué le falta.
          </Typography>
        </Stack>
      )}

      {error ? (
        <EstadoError titulo="No pudimos cargar los pasajeros" onRetry={() => refetch()} />
      ) : (
        <Card sx={{ overflow: 'hidden', opacity: isFetching && !isLoading ? 0.7 : 1, transition: 'opacity .2s' }}>
          {isLoading ? (
            <FilasSkeleton columnas={7} />
          ) : pasajeros.length === 0 ? (
            searchDemorado ? (
              <EstadoVacio
                titulo={`No encontramos pasajeros con “${searchDemorado}”`}
                texto="Revisá cómo está escrito o probá buscando por DNI."
                accion={<Button variant="outlined" onClick={() => setSearch('')}>Limpiar búsqueda</Button>}
              />
            ) : (
              <EstadoVacio titulo="No hay pasajeros para mostrar" texto="Probá cambiando los filtros." />
            )
          ) : (
            <>
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Pasajero</TableCell>
                      {mes ? (
                        <>
                          <TableCell>Viaje</TableCell>
                          <TableCell>Cuota del mes</TableCell>
                          <TableCell align="right">Monto esperado</TableCell>
                          <TableCell align="right">Saldo</TableCell>
                          <TableCell>Estado</TableCell>
                          <TableCell>Cuotas</TableCell>
                        </>
                      ) : (
                        <>
                          <TableCell>DNI</TableCell>
                          <TableCell>Institución</TableCell>
                          <TableCell>Factura</TableCell>
                          <TableCell>Pasaporte</TableCell>
                          <TableCell>ETA</TableCell>
                          <TableCell>Autorización</TableCell>
                          <TableCell>Asistencia</TableCell>
                          <TableCell>Cuotas</TableCell>
                        </>
                      )}
                      <TableCell align="right" />
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {pasajeros.map((p) => {
                      const info = p.estadoInfo ? COLOR_INFO[p.estadoInfo] : null;
                      const cuotaMes = p.pagosDelMes?.[0];
                      const fila = (
                        <TableRow
                          key={p.idPasajero}
                          hover
                          onClick={() => navigate(rutaPasajero(p.idPasajero))}
                          sx={{
                            cursor: 'pointer',
                            bgcolor: info && !mes ? alpha(info.fondo, 0.5) : undefined,
                            opacity: p.estado === 'B' ? 0.6 : 1,
                            '& td:first-of-type': info && !mes ? { boxShadow: `inset 4px 0 0 ${info.borde}` } : {},
                          }}
                        >
                          <TableCell sx={{ minWidth: 220 }}>
                            <CeldaPersona
                              nombres={p.nombres}
                              apellido={p.apellido}
                              sub={p.estado === 'B' ? 'Dado de baja' : p.email}
                            />
                          </TableCell>
                          {mes ? (
                            <>
                              <TableCell>{cuotaMes?.nombrePrograma ?? '—'}</TableCell>
                              <TableCell>
                                {cuotaMes ? `Cuota ${cuotaMes.numeroCuota} · ${dayjs(cuotaMes.fechaVencimiento).format('DD/MM')}` : '—'}
                                {(p.pagosDelMes?.length ?? 0) > 1 && (
                                  <Typography sx={{ fontSize: 12, color: 'text.secondary' }}>
                                    y {plural((p.pagosDelMes?.length ?? 1) - 1, 'cuota')} más
                                  </Typography>
                                )}
                              </TableCell>
                              <TableCell align="right">{formatMonto(p.pagosDelMes?.reduce((s, c) => s + Number(c.monto), 0))}</TableCell>
                              <TableCell align="right" sx={{ fontWeight: 600 }}>
                                {formatMonto(p.pagosDelMes?.reduce((s, c) => s + Number(c.saldo), 0))}
                              </TableCell>
                              <TableCell>{cuotaMes ? <ChipCuota estado={cuotaMes.estado} /> : '—'}</TableCell>
                              <TableCell><ChipMorosidad alerta={p.alertaMorosidad} meses={p.mesesAdeudados} /></TableCell>
                            </>
                          ) : (
                            <>
                              <TableCell sx={{ whiteSpace: 'nowrap' }}>{formatDni(p.dni)}</TableCell>
                              <TableCell sx={{ minWidth: 160 }}>
                                <Typography sx={{ fontSize: 14 }}>{p.institucion?.institucion ?? '—'}</Typography>
                                <Typography sx={{ fontSize: 12, color: 'text.secondary', mt: 0.25 }}>{nombreProvincia(p.idProvincia)}</Typography>
                              </TableCell>
                              <TableCell>{p.idFactura}</TableCell>
                              <TableCell>
                                {p.idPasaporte ? <Chip color="success" label="Cargado" /> : <Chip label="Sin cargar" />}
                              </TableCell>
                              <TableCell><Hecho hecho={p.etaHecha} /></TableCell>
                              <TableCell>
                                <Hecho
                                  hecho={p.autorizacionHecha}
                                  texto={TIPOS_AUTORIZACION.find((t) => t.value === p.tipoAutorizacion)?.label ?? null}
                                />
                              </TableCell>
                              <TableCell sx={{ maxWidth: 160 }}>
                                <Hecho hecho={p.asistenciaHecha} texto={p.asistenciaViajero} />
                              </TableCell>
                              <TableCell><ChipMorosidad alerta={p.alertaMorosidad} meses={p.mesesAdeudados} /></TableCell>
                            </>
                          )}
                          <TableCell align="right" sx={{ whiteSpace: 'nowrap' }} onClick={(e) => e.stopPropagation()}>
                            {isEditor ? (
                              <>
                                <IconButton size="small" aria-label="Editar" onClick={() => navigate(rutaPasajeroEditar(p.idPasajero))}>
                                  <EditOutlinedIcon fontSize="small" />
                                </IconButton>
                                <IconButton size="small" aria-label="Más opciones" onClick={(e) => setMenu({ el: e.currentTarget, p })}>
                                  <MoreVertIcon fontSize="small" />
                                </IconButton>
                              </>
                            ) : (
                              <IconButton size="small" onClick={() => navigate(rutaPasajero(p.idPasajero))}>
                                <ChevronRightIcon fontSize="small" />
                              </IconButton>
                            )}
                          </TableCell>
                        </TableRow>
                      );
                      const tip = !mes && tooltipFaltantes(p);
                      return tip ? (
                        <Tooltip key={p.idPasajero} title={tip} placement="top-start" followCursor>
                          {fila}
                        </Tooltip>
                      ) : (
                        fila
                      );
                    })}
                  </TableBody>
                </Table>
              </TableContainer>
              <Paginacion
                total={total}
                page={page}
                limit={limit}
                onPage={setPage}
                onLimit={(l) => {
                  setLimit(l);
                  setPage(1);
                }}
              />
            </>
          )}
        </Card>
      )}

      <Menu anchorEl={menu?.el} open={!!menu} onClose={() => setMenu(null)}>
        <MenuItem onClick={() => { navigate(rutaPasajero(menu!.p.idPasajero)); setMenu(null); }}>
          <ListItemIcon><ChevronRightIcon fontSize="small" /></ListItemIcon>
          Ver ficha
        </MenuItem>
        <MenuItem onClick={() => { navigate(`${rutaPasajero(menu!.p.idPasajero)}?tab=pagos&registrar=1`); setMenu(null); }}>
          Registrar pago
        </MenuItem>
        {menu?.p.estado === 'A' && (
          <MenuItem sx={{ color: 'error.main' }} onClick={() => { setBaja(menu.p); setMenu(null); }}>
            Dar de baja
          </MenuItem>
        )}
      </Menu>
      <DialogoBajaPasajero pasajero={baja} onClose={() => setBaja(null)} />
    </>
  );
};

export default Pasajeros;

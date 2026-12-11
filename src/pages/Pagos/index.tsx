import { useMemo, useState } from 'react';
import {
  Box,
  Button,
  Card,
  IconButton,
  InputAdornment,
  MenuItem,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import SearchIcon from '@mui/icons-material/Search';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import ReceiptLongOutlinedIcon from '@mui/icons-material/ReceiptLongOutlined';
import { DatePicker } from '@mui/x-date-pickers';
import dayjs from 'dayjs';
import { useNavigate } from 'react-router';
import EncabezadoPagina from '../../components/EncabezadoPagina';
import CeldaPersona from '../../components/CeldaPersona';
import Paginacion from '../../components/Paginacion';
import AvisoSoloLectura from '../../components/AvisoSoloLectura';
import TarjetaEstadistica from '../../components/TarjetaEstadistica';
import DialogoBase from '../../components/DialogoBase';
import BuscadorPasajero from '../../components/BuscadorPasajero';
import DialogoPago from '../../components/dialogos/DialogoPago';
import { EstadoError, EstadoVacio, FilasSkeleton } from '../../components/Estados';
import { usePagos } from '../../lib/hooks/usePagos';
import { useInstituciones } from '../../lib/hooks/useInstituciones';
import { useViajes, useViajesPasajero } from '../../lib/hooks/useViajes';
import { useDebounce } from '../../lib/hooks/useDebounce';
import { useAuthContext } from '../../lib/hooks/contextHooks/useAuthContext';
import { rutaImprimirRecibo, rutaPasajero } from '../../lib/constants/routes';
import { MEDIOS_DE_PAGO } from '../../lib/constants/negocio';
import { IPagoListadoResponse } from '../../lib/responses/pagos';
import { formatDni, formatFecha, formatMonto, plural } from '../../lib/utils/format';
import { colorTokens } from '../../theme';

const SELECT = { inputLabel: { shrink: true }, select: { displayEmpty: true } };

/** "Cuota 4, Cuota 5 (parcial)". Los pagos viejos sin viaje muestran la cuota que tenían cargada. */
const textoCuotas = (p: IPagoListadoResponse) => {
  if (p.cuotasCubiertas.length) {
    return p.cuotasCubiertas
      .map((c) => `Cuota ${c.numeroCuota}${Number(c.saldoCuota) > 0 ? ' (parcial)' : ''}`)
      .join(', ');
  }
  return p.numeroCuota ? `Cuota ${p.numeroCuota}` : '—';
};

/** Corrige un pago del listado: el diálogo necesita los viajes del pasajero de ese pago */
const CorregirPago = ({ pago, onClose }: { pago: IPagoListadoResponse; onClose: () => void }) => {
  const { viajes } = useViajesPasajero(pago.idPasajero);
  return (
    <DialogoPago
      open
      onClose={onClose}
      pasajero={pago.pasajero}
      viajes={viajes}
      idViajeInicial={pago.idViaje ?? undefined}
      pago={pago}
    />
  );
};

/** K1 · Pagos: listado general de pagos, con filtros como en Pasajeros */
const Pagos = () => {
  const navigate = useNavigate();
  const { isEditor } = useAuthContext();
  const [search, setSearch] = useState('');
  const [idInstitucion, setIdInstitucion] = useState('');
  const [idViaje, setIdViaje] = useState('');
  const [idMedioDePago, setIdMedioDePago] = useState('');
  const [fechaDesde, setFechaDesde] = useState('');
  const [fechaHasta, setFechaHasta] = useState('');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [registrar, setRegistrar] = useState(false);
  const [corregir, setCorregir] = useState<IPagoListadoResponse | null>(null);

  const searchDemorado = useDebounce(search.trim());
  const params = useMemo(
    () => ({
      search: searchDemorado || undefined,
      idInstitucion: idInstitucion ? Number(idInstitucion) : undefined,
      idViaje: idViaje ? Number(idViaje) : undefined,
      idMedioDePago: idMedioDePago ? Number(idMedioDePago) : undefined,
      fechaDesde: fechaDesde || undefined,
      fechaHasta: fechaHasta || undefined,
      page,
      limit,
    }),
    [searchDemorado, idInstitucion, idViaje, idMedioDePago, fechaDesde, fechaHasta, page, limit],
  );
  const { pagos, total, totalCobrado, isLoading, isFetching, error, refetch } = usePagos(params);
  const { instituciones } = useInstituciones();
  const { viajes } = useViajes({ limit: 100 });

  const cambiar = <T,>(setter: (v: T) => void) => (v: T) => {
    setter(v);
    setPage(1);
  };

  const hayFiltros = !!(searchDemorado || idInstitucion || idViaje || idMedioDePago || fechaDesde || fechaHasta);
  const limpiarFiltros = () => {
    setSearch('');
    setIdInstitucion('');
    setIdViaje('');
    setIdMedioDePago('');
    setFechaDesde('');
    setFechaHasta('');
    setPage(1);
  };

  const fecha = (valor: string) => (valor ? dayjs(valor) : null);
  const aTexto = (d: dayjs.Dayjs | null) => (d && d.isValid() ? d.format('YYYY-MM-DD') : '');

  return (
    <>
      <EncabezadoPagina
        title="Pagos"
        subtitle={isLoading ? 'Cargando pagos…' : `${plural(total, 'pago registrado', 'pagos registrados')}${hayFiltros ? ' con los filtros aplicados' : ''}`}
        acciones={
          isEditor && (
            <Button variant="contained" startIcon={<AddIcon />} onClick={() => setRegistrar(true)}>
              Registrar pago
            </Button>
          )
        }
      />
      <AvisoSoloLectura />

      <Card sx={{ p: '20px 16px 16px', display: 'flex', flexDirection: 'column', gap: 1.5 }}>
        <Box sx={{ display: 'grid', gap: 1.5, gridTemplateColumns: { xs: '1fr', md: '2fr 1fr 1fr' }, alignItems: 'center' }}>
          <TextField
            label="Buscar"
            placeholder="Nombres, apellido o DNI del pasajero"
            value={search}
            onChange={(e) => cambiar(setSearch)(e.target.value)}
            slotProps={{
              inputLabel: { shrink: true },
              input: { startAdornment: <InputAdornment position="start"><SearchIcon sx={{ fontSize: 20 }} /></InputAdornment> },
            }}
          />
          <TextField select label="Institución" value={idInstitucion} onChange={(e) => cambiar(setIdInstitucion)(e.target.value)} slotProps={SELECT}>
            <MenuItem value="">Todas</MenuItem>
            {instituciones.map((i) => (
              <MenuItem key={i.idInstitucion} value={String(i.idInstitucion)}>{i.institucion}</MenuItem>
            ))}
          </TextField>
          <TextField select label="Viaje" value={idViaje} onChange={(e) => cambiar(setIdViaje)(e.target.value)} slotProps={SELECT}>
            <MenuItem value="">Todos</MenuItem>
            {viajes.map((v) => (
              <MenuItem key={v.idViaje} value={String(v.idViaje)}>
                {v.programa?.nombrePrograma ?? `Viaje ${v.idViaje}`} · {formatFecha(v.fechaSalida)}
              </MenuItem>
            ))}
          </TextField>
        </Box>
        <Box sx={{ display: 'grid', gap: 1.5, gridTemplateColumns: { xs: '1fr', md: '1fr 1fr 1fr auto' }, alignItems: 'center' }}>
          <TextField select label="Medio de pago" value={idMedioDePago} onChange={(e) => cambiar(setIdMedioDePago)(e.target.value)} slotProps={SELECT}>
            <MenuItem value="">Todos</MenuItem>
            {MEDIOS_DE_PAGO.map((m) => (
              <MenuItem key={m.idMedioDePago} value={String(m.idMedioDePago)}>{m.medioDePago}</MenuItem>
            ))}
          </TextField>
          <DatePicker
            label="Desde"
            value={fecha(fechaDesde)}
            maxDate={fecha(fechaHasta) ?? undefined}
            onChange={(d) => cambiar(setFechaDesde)(aTexto(d))}
            slotProps={{
              textField: { InputLabelProps: { shrink: true } },
              field: { clearable: true, onClear: () => cambiar(setFechaDesde)('') },
            }}
          />
          <DatePicker
            label="Hasta"
            value={fecha(fechaHasta)}
            minDate={fecha(fechaDesde) ?? undefined}
            onChange={(d) => cambiar(setFechaHasta)(aTexto(d))}
            slotProps={{
              textField: { InputLabelProps: { shrink: true } },
              field: { clearable: true, onClear: () => cambiar(setFechaHasta)('') },
            }}
          />
          <Button variant="outlined" disabled={!hayFiltros} onClick={limpiarFiltros}>
            Limpiar filtros
          </Button>
        </Box>
      </Card>

      <Stack direction={{ xs: 'column', md: 'row' }} gap={2}>
        <TarjetaEstadistica
          label="Total cobrado"
          tono="success"
          value={formatMonto(totalCobrado)}
          sub={hayFiltros ? 'Con los filtros aplicados' : 'Todos los pagos registrados'}
          colorValor={colorTokens.success.main}
        />
        <TarjetaEstadistica label="Pagos" value={total} sub={hayFiltros ? 'Con los filtros aplicados' : 'Registrados en total'} />
      </Stack>

      {error ? (
        <EstadoError titulo="No pudimos cargar los pagos" onRetry={() => refetch()} />
      ) : (
        <Card sx={{ overflow: 'hidden', opacity: isFetching && !isLoading ? 0.7 : 1, transition: 'opacity .2s' }}>
          {isLoading ? (
            <FilasSkeleton columnas={7} />
          ) : pagos.length === 0 ? (
            hayFiltros ? (
              <EstadoVacio
                titulo="No hay pagos con esos filtros"
                texto="Probá cambiando o limpiando los filtros."
                accion={<Button variant="outlined" onClick={limpiarFiltros}>Limpiar filtros</Button>}
              />
            ) : (
              <EstadoVacio titulo="Todavía no hay pagos registrados" texto="Los pagos se registran desde la ficha de cada pasajero." />
            )
          ) : (
            <>
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Fecha</TableCell>
                      <TableCell>Pasajero</TableCell>
                      <TableCell>Institución</TableCell>
                      <TableCell>Viaje</TableCell>
                      <TableCell>Cuotas que cubre</TableCell>
                      <TableCell>Medio de pago</TableCell>
                      <TableCell align="right">Monto</TableCell>
                      <TableCell align="right" />
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {pagos.map((p) => (
                      <TableRow
                        key={p.idPago}
                        hover
                        onClick={() => navigate(`${rutaPasajero(p.idPasajero)}?tab=pagos`)}
                        sx={{ cursor: 'pointer', opacity: p.pasajero.estado === 'B' ? 0.6 : 1 }}
                      >
                        <TableCell sx={{ whiteSpace: 'nowrap' }}>{formatFecha(p.fechaPago)}</TableCell>
                        <TableCell sx={{ minWidth: 220 }}>
                          <CeldaPersona
                            nombres={p.pasajero.nombres}
                            apellido={p.pasajero.apellido}
                            sub={p.pasajero.estado === 'B' ? 'Dado de baja' : `DNI ${formatDni(p.pasajero.dni)}`}
                          />
                        </TableCell>
                        <TableCell sx={{ minWidth: 160 }}>{p.pasajero.institucion?.institucion ?? '—'}</TableCell>
                        <TableCell sx={{ minWidth: 160 }}>
                          {p.viaje ? (
                            <>
                              <Typography sx={{ fontSize: 14 }}>{p.viaje.programa.nombrePrograma}</Typography>
                              <Typography sx={{ fontSize: 12, color: 'text.secondary', mt: 0.25 }}>
                                Salida {formatFecha(p.viaje.fechaSalida)}
                              </Typography>
                            </>
                          ) : (
                            <Typography sx={{ fontSize: 13, color: 'text.secondary' }}>Sin viaje</Typography>
                          )}
                        </TableCell>
                        <TableCell sx={{ fontSize: 13 }}>{textoCuotas(p)}</TableCell>
                        <TableCell>{p.medioDePago.medioDePago}</TableCell>
                        <TableCell align="right" sx={{ whiteSpace: 'nowrap', fontWeight: 600, color: colorTokens.success.main }}>
                          {formatMonto(p.montoAbonado)}
                        </TableCell>
                        <TableCell align="right" sx={{ whiteSpace: 'nowrap' }} onClick={(e) => e.stopPropagation()}>
                          <Tooltip title="Imprimir recibo">
                            <IconButton size="small" aria-label="Imprimir recibo" onClick={() => navigate(rutaImprimirRecibo(p.idPago))}>
                              <ReceiptLongOutlinedIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                          {isEditor && (
                            <Tooltip title="Corregir pago">
                              <IconButton size="small" aria-label="Corregir pago" onClick={() => setCorregir(p)}>
                                <EditOutlinedIcon fontSize="small" />
                              </IconButton>
                            </Tooltip>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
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

      <DialogoBase open={registrar} onClose={() => setRegistrar(false)} title="Registrar pago" width={520}>
        <Stack gap={1.5}>
          <Typography sx={{ fontSize: 14, color: 'text.secondary' }}>
            Elegí el pasajero. Se abre su ficha con el formulario para registrar el pago.
          </Typography>
          <BuscadorPasajero
            value={null}
            onChange={(pasajero) => {
              if (!pasajero) return;
              setRegistrar(false);
              navigate(`${rutaPasajero(pasajero.idPasajero)}?tab=pagos&registrar=1`);
            }}
          />
        </Stack>
      </DialogoBase>
      {corregir && <CorregirPago pago={corregir} onClose={() => setCorregir(null)} />}
    </>
  );
};

export default Pagos;

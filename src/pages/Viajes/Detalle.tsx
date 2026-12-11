import { useState } from 'react';
import {
  Box,
  Button,
  Card,
  Chip,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import LuggageOutlinedIcon from '@mui/icons-material/LuggageOutlined';
import PrintOutlinedIcon from '@mui/icons-material/PrintOutlined';
import AddIcon from '@mui/icons-material/Add';
import FlightOutlinedIcon from '@mui/icons-material/FlightOutlined';
import HotelOutlinedIcon from '@mui/icons-material/HotelOutlined';
import { useNavigate, useParams } from 'react-router';
import EncabezadoPagina from '../../components/EncabezadoPagina';
import Tarjeta from '../../components/Tarjeta';
import CeldaPersona from '../../components/CeldaPersona';
import AvisoSoloLectura from '../../components/AvisoSoloLectura';
import { CargandoDetalle, EstadoError } from '../../components/Estados';
import { ChipMorosidad, estadoPasaporte } from '../../components/Chips';
import { LineaVuelo, TRAMOS } from '../../components/Vuelos';
import DialogoQuitarDelViaje from '../../components/dialogos/DialogoQuitarDelViaje';
import DialogoCambiarVuelos from './components/DialogoCambiarVuelos';
import DialogoAgregarPasajeros from './components/DialogoAgregarPasajeros';
import DialogoPlanCuotas from './components/DialogoPlanCuotas';
import DialogoImprimirViaje from './components/DialogoImprimirViaje';
import { useEstadosCuenta, usePlanCuotas, useViaje } from '../../lib/hooks/useViajes';
import { useAuthContext } from '../../lib/hooks/contextHooks/useAuthContext';
import { ROUTES, rutaPasajero, rutaPrograma } from '../../lib/constants/routes';
import { formatDni, formatFecha, formatMonto, plural } from '../../lib/utils/format';
import { duracionDias, esTentativa, fechaRegreso } from '../../lib/utils/viajes';
import { colorTokens } from '../../theme';

/** V6 / V10 */
const DetalleViaje = () => {
  const { id } = useParams();
  const idViaje = Number(id);
  const navigate = useNavigate();
  const { isEditor } = useAuthContext();
  const { viaje, isLoading, error, refetch } = useViaje(idViaje);
  const { plan } = usePlanCuotas(idViaje);
  const cuotas = (plan?.items ?? []).filter((c) => c.estado === 'A').sort((a, b) => a.numeroCuota - b.numeroCuota);
  const estados = useEstadosCuenta(idViaje, viaje?.pasajeros.map((p) => p.idPasajero) ?? [], cuotas.length > 0);

  const [vuelos, setVuelos] = useState(false);
  const [agregar, setAgregar] = useState(false);
  const [planAbierto, setPlanAbierto] = useState(false);
  const [imprimir, setImprimir] = useState(false);
  const [quitar, setQuitar] = useState<{ idPasajero: number; nombre: string } | null>(null);

  if (isLoading) return <CargandoDetalle />;
  if (error || !viaje) return <EstadoError titulo="No pudimos cargar el viaje" onRetry={() => refetch()} />;

  const tentativa = esTentativa(viaje);
  const regreso = fechaRegreso(viaje);
  const dias = duracionDias(viaje);
  const tieneVuelos = TRAMOS.some((t) => viaje[t.key]);
  const fechaLimite = regreso ?? viaje.fechaSalida;
  const totalPrograma = Number(viaje.programa?.montoTotalViaje ?? 0);
  const sumaPlan = cuotas.reduce((s, c) => s + Number(c.monto), 0);
  const coincide = Math.abs(sumaPlan - totalPrograma) < 0.005;
  const titulo = `${viaje.programa?.nombrePrograma ?? 'Viaje'} · ${formatFecha(viaje.fechaSalida)}`;

  const pagaron = (idCuota: number) =>
    estados.filter((e) => e?.cuotas.find((c) => c.idCuota === idCuota)?.estado === 'PAGADA').length;

  return (
    <>
      <EncabezadoPagina migas={[{ label: 'Viajes', to: ROUTES.viajes.path }, { label: titulo }]} />
      <AvisoSoloLectura />

      <Card sx={{ p: 3 }}>
        <Stack direction={{ xs: 'column', md: 'row' }} alignItems={{ md: 'center' }} gap={2.5}>
          <Box sx={{ width: 56, height: 56, borderRadius: '12px', bgcolor: colorTokens.primary.light, display: 'grid', placeItems: 'center', flexShrink: 0 }}>
            <LuggageOutlinedIcon sx={{ color: 'primary.main', fontSize: 28 }} />
          </Box>
          <Box flex={1}>
            <Typography variant="h2" component="h1">{viaje.programa?.nombrePrograma}</Typography>
            <Stack direction="row" gap={1} flexWrap="wrap" sx={{ mt: 1 }}>
              {viaje.programa?.tipoPrograma && <Chip color="primary" label={viaje.programa.tipoPrograma.tipoPrograma} />}
              {viaje.programa?.paisDestino && <Chip label={viaje.programa.paisDestino.pais} />}
              <Chip color="success" label={plural(viaje.pasajeros.length, 'pasajero')} />
              {tentativa && <Chip color="warning" label="Fecha tentativa" />}
            </Stack>
            <Typography sx={{ fontSize: 14, color: 'text.secondary', mt: 1 }}>
              {tentativa ? 'Salida tentativa' : 'Salida'} {formatFecha(viaje.fechaSalida)} · {regreso ? `Regreso ${formatFecha(regreso)}` : 'Regreso a definir'}
              {regreso && dias ? ` · ${dias} días` : ''}
            </Typography>
          </Box>
          <Button variant="outlined" onClick={() => navigate(rutaPrograma(viaje.idPrograma))}>Ver programa</Button>
        </Stack>
      </Card>

      <Tarjeta
        title="Vuelos del grupo"
        subtitle="Todos los pasajeros del viaje viajan en estos vuelos."
        acciones={isEditor && (
          <Button variant={tieneVuelos ? 'outlined' : 'contained'} startIcon={tieneVuelos ? undefined : <FlightOutlinedIcon />} onClick={() => setVuelos(true)}>
            {tieneVuelos ? 'Cambiar vuelos' : 'Cargar vuelos'}
          </Button>
        )}
      >
        {tieneVuelos ? (
          <Box>
            {TRAMOS.map((t) => (
              <LineaVuelo key={t.key} vuelo={viaje[t.key]} tipo={t.tipo} sentido={t.sentido} />
            ))}
          </Box>
        ) : (
          <Box sx={{ bgcolor: colorTokens.warning.lighter, border: '1px solid', borderColor: colorTokens.warning.mid, borderRadius: '10px', p: 2.5, display: 'flex', gap: 1.5, alignItems: 'center' }}>
            <FlightOutlinedIcon sx={{ color: colorTokens.warning.main }} />
            <Box>
              <Typography sx={{ fontSize: 14, fontWeight: 600, color: colorTokens.warning.darker }}>Vuelos pendientes</Typography>
              <Typography sx={{ fontSize: 13, color: colorTokens.warning.dark, mt: 0.25 }}>
                Cargalos cuando se compren los pasajes. Hasta entonces, la fecha de salida es tentativa.
              </Typography>
            </Box>
          </Box>
        )}
        {viaje.alojamientoEntreVuelos && (
          <Stack direction="row" alignItems="center" gap={1.25} sx={{ pt: 1.5, borderTop: '1px solid', borderColor: colorTokens.page.borderLight }}>
            <HotelOutlinedIcon sx={{ fontSize: 20, color: 'text.secondary' }} />
            <Typography sx={{ fontSize: 14 }}>
              <Box component="span" sx={{ color: 'text.secondary' }}>Alojamiento entre vuelos:</Box>{' '}
              <b>{viaje.alojamientoEntreVuelos}</b>
            </Typography>
          </Stack>
        )}
      </Tarjeta>

      <Tarjeta
        title="Plan de cuotas"
        subtitle="Todos los pasajeros del viaje comparten este plan. Los pagos de cada pasajero se aplican a las cuotas en orden de vencimiento."
        acciones={isEditor && (
          <Button variant="outlined" onClick={() => setPlanAbierto(true)}>{cuotas.length ? 'Editar plan' : 'Cargar plan'}</Button>
        )}
      >
        {cuotas.length === 0 ? (
          <Typography sx={{ fontSize: 14, color: 'text.secondary' }}>Todavía no tiene plan de cuotas.</Typography>
        ) : (
          <>
            <TableContainer sx={{ border: '1px solid', borderColor: 'divider', borderRadius: '10px' }}>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Cuota</TableCell>
                    <TableCell>Vencimiento</TableCell>
                    <TableCell align="right">Monto por pasajero</TableCell>
                    <TableCell>Pagaron</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {cuotas.map((c) => {
                    const n = pagaron(c.idCuota);
                    const todos = viaje.pasajeros.length;
                    return (
                      <TableRow key={c.idCuota}>
                        <TableCell sx={{ fontWeight: 600 }}>Cuota {c.numeroCuota}{c.numeroCuota === 1 ? ' · inicial' : ''}</TableCell>
                        <TableCell>{formatFecha(c.fechaVencimiento)}</TableCell>
                        <TableCell align="right">{formatMonto(c.monto)}</TableCell>
                        <TableCell>
                          <Chip color={todos && n === todos ? 'success' : n > 0 ? 'warning' : 'default'} label={`${n} de ${todos}`} />
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </TableContainer>
            <Stack direction="row" alignItems="center" gap={1.5} flexWrap="wrap">
              <Typography sx={{ fontSize: 13, color: 'text.secondary' }}>
                Suma de las cuotas: <b>{formatMonto(sumaPlan)}</b> · Monto total del programa: <b>{formatMonto(totalPrograma)}</b>
              </Typography>
              {coincide ? <Chip color="success" label="Coincide" /> : <Chip color="warning" label="No coincide" />}
            </Stack>
          </>
        )}
      </Tarjeta>

      <Card sx={{ overflow: 'hidden' }}>
        <Stack direction="row" alignItems="center" justifyContent="space-between" gap={2} flexWrap="wrap" sx={{ p: '20px 24px 16px' }}>
          <Stack direction="row" alignItems="center" gap={1.25}>
            <Typography variant="h4" component="h2">Pasajeros del viaje</Typography>
            <Chip color="primary" label={viaje.pasajeros.length} />
          </Stack>
          <Stack direction="row" gap={1}>
            <Button variant="outlined" startIcon={<PrintOutlinedIcon />} onClick={() => setImprimir(true)}>Imprimir</Button>
            {isEditor && (
              <Button variant="contained" startIcon={<AddIcon />} onClick={() => setAgregar(true)}>Agregar pasajeros</Button>
            )}
          </Stack>
        </Stack>
        {viaje.pasajeros.length === 0 ? (
          <Typography sx={{ px: 3, pb: 3, fontSize: 14, color: 'text.secondary' }}>Todavía no hay pasajeros en este viaje.</Typography>
        ) : (
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Pasajero</TableCell>
                  <TableCell>DNI</TableCell>
                  <TableCell>Institución</TableCell>
                  <TableCell>Pasaporte</TableCell>
                  {cuotas.length > 0 && <TableCell>Cuotas</TableCell>}
                  {isEditor && <TableCell />}
                </TableRow>
              </TableHead>
              <TableBody>
                {[...viaje.pasajeros]
                  .sort((a, b) => a.apellido.localeCompare(b.apellido))
                  .map((p) => {
                    const pas = estadoPasaporte(p.pasaporte?.fechaVencimiento, fechaLimite);
                    return (
                      <TableRow key={p.idPasajero} hover sx={{ cursor: 'pointer' }} onClick={() => navigate(rutaPasajero(p.idPasajero))}>
                        <TableCell><CeldaPersona nombres={p.nombres} apellido={p.apellido} sub={p.email} /></TableCell>
                        <TableCell sx={{ whiteSpace: 'nowrap' }}>{formatDni(p.dni)}</TableCell>
                        <TableCell>{p.institucion?.institucion ?? '—'}</TableCell>
                        <TableCell><Chip color={pas.color} label={pas.nivel === 'pronto' ? 'Vigente' : pas.label} /></TableCell>
                        {cuotas.length > 0 && <TableCell><ChipMorosidad alerta={p.alertaMorosidad} meses={p.mesesAdeudados} /></TableCell>}
                        {isEditor && (
                          <TableCell align="right" onClick={(e) => e.stopPropagation()}>
                            <Button size="small" color="error" onClick={() => setQuitar({ idPasajero: p.idPasajero, nombre: `${p.nombres} ${p.apellido}` })}>
                              Quitar
                            </Button>
                          </TableCell>
                        )}
                      </TableRow>
                    );
                  })}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Card>

      <DialogoCambiarVuelos open={vuelos} onClose={() => setVuelos(false)} viaje={viaje} />
      <DialogoAgregarPasajeros open={agregar} onClose={() => setAgregar(false)} viaje={viaje} />
      <DialogoPlanCuotas open={planAbierto} onClose={() => setPlanAbierto(false)} idViaje={idViaje} titulo={titulo} montoTotal={totalPrograma} cuotas={cuotas} />
      <DialogoImprimirViaje open={imprimir} onClose={() => setImprimir(false)} idViaje={idViaje} />
      <DialogoQuitarDelViaje datos={quitar ? { idViaje, ...quitar } : null} onClose={() => setQuitar(null)} />
    </>
  );
};

export default DetalleViaje;

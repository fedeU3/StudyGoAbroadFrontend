import { useMemo, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Card,
  Chip,
  IconButton,
  LinearProgress,
  Skeleton,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tooltip,
  Typography,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import PrintOutlinedIcon from '@mui/icons-material/PrintOutlined';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import dayjs from 'dayjs';
import TarjetaEstadistica from './TarjetaEstadistica';
import Segmentado from './Segmentado';
import { ChipCuota } from './Chips';
import { EstadoVacio } from './Estados';
import DialogoPago from './dialogos/DialogoPago';
import { useEstadoCuenta } from '../lib/hooks/useViajes';
import { usePagosPasajero } from '../lib/hooks/usePagos';
import { IPagoResponse } from '../lib/responses/pagos';
import { MEDIOS_DE_PAGO } from '../lib/constants/negocio';
import { rutaImprimirRecibo } from '../lib/constants/routes';
import { formatFecha, formatMonto, plural } from '../lib/utils/format';
import { nombreViaje } from '../lib/utils/viajes';
import { colorTokens } from '../theme';

type ViajeOpcion = { idViaje: number; fechaSalida: string; programa?: { nombrePrograma: string } };

type Props = {
  pasajero: { idPasajero: number; nombres: string; apellido: string };
  viajes: ViajeOpcion[];
  isEditor: boolean;
  /** 'ficha' (P8, íconos) o 'pagos' (K1, botones de texto) */
  variante?: 'ficha' | 'pagos';
  abrirRegistrar?: boolean;
  onCerrarRegistrar?: () => void;
};

/** P8 / K1: estado de cuenta de un pasajero en un viaje y su historial de pagos */
const EstadoCuentaPasajero = ({ pasajero, viajes, isEditor, variante = 'ficha', abrirRegistrar, onCerrarRegistrar }: Props) => {
  const [idViaje, setIdViaje] = useState<number | undefined>(viajes[0]?.idViaje);
  const viajeActual = viajes.find((v) => v.idViaje === idViaje) ?? viajes[0];
  const { estadoCuenta, isLoading } = useEstadoCuenta(viajeActual?.idViaje, pasajero.idPasajero);
  const { pagos } = usePagosPasajero(pasajero.idPasajero);
  const [registrar, setRegistrar] = useState(false);
  const [corregir, setCorregir] = useState<IPagoResponse | null>(null);

  const pagosViaje = useMemo(
    () =>
      pagos
        .filter((p) => p.idViaje === viajeActual?.idViaje)
        .sort((a, b) => dayjs(a.fechaPago).diff(dayjs(b.fechaPago)) || a.idPago - b.idPago),
    [pagos, viajeActual],
  );

  if (!viajeActual)
    return (
      <Card>
        <EstadoVacio titulo="Sin viajes" texto="El pasajero no está en ningún viaje, así que todavía no tiene cuotas ni pagos." />
      </Card>
    );

  const cuotas = estadoCuenta?.cuotas ?? [];
  const pagadas = cuotas.filter((c) => c.estado === 'PAGADA').length;
  const parciales = cuotas.filter((c) => c.estado === 'PARCIAL').length;
  const total = Number(estadoCuenta?.totalPlan ?? 0);
  const abonado = Number(estadoCuenta?.totalAbonado ?? 0);
  const avance = total > 0 ? Math.min(100, Math.round((abonado / total) * 100)) : 0;
  const nombrePrograma = viajeActual.programa?.nombrePrograma ?? '';
  const medio = (p: IPagoResponse) =>
    p.medioDePago?.medioDePago ?? MEDIOS_DE_PAGO.find((m) => m.idMedioDePago === p.idMedioDePago)?.medioDePago ?? '—';

  const registrarAbierto = registrar || !!abrirRegistrar;
  const cerrarRegistrar = () => {
    setRegistrar(false);
    onCerrarRegistrar?.();
  };

  return (
    <Stack gap={3}>
      {viajes.length > 1 && (
        <Segmentado
          opciones={viajes.map((v) => ({ value: String(v.idViaje), label: nombreViaje(v) }))}
          value={String(viajeActual.idViaje)}
          onChange={(v) => setIdViaje(Number(v))}
        />
      )}
      <Stack direction={{ xs: 'column', md: 'row' }} gap={2}>
        {isLoading || !estadoCuenta ? (
          [0, 1, 2].map((k) => <Skeleton key={k} variant="rounded" height={104} sx={{ flex: 1 }} />)
        ) : (
          <>
            <TarjetaEstadistica label="Total del programa" value={formatMonto(estadoCuenta.totalPlan)} sub={`${nombrePrograma} · ${plural(cuotas.length, 'cuota')}`} />
            <TarjetaEstadistica
              label="Pagos registrados"
              tono="success"
              value={formatMonto(estadoCuenta.totalAbonado)}
              colorValor={colorTokens.success.main}
              sub={`${plural(pagadas, 'cuota pagada', 'cuotas pagadas')}${parciales ? ` y ${parciales} parcial${parciales > 1 ? 'es' : ''}` : ''}`}
            />
            <TarjetaEstadistica
              label="Saldo pendiente"
              tono="warning"
              value={formatMonto(estadoCuenta.saldo)}
              colorValor={colorTokens.warning.dark}
              sub="Calculado automáticamente"
            />
          </>
        )}
      </Stack>

      <Card sx={{ p: '18px 20px' }}>
        <Stack direction="row" justifyContent="space-between" sx={{ mb: 1.25 }}>
          <Typography sx={{ fontSize: 14, fontWeight: 600 }}>Avance de pagos</Typography>
          <Typography sx={{ fontSize: 14, fontWeight: 700, color: colorTokens.success.main }}>{avance}%</Typography>
        </Stack>
        <LinearProgress variant="determinate" value={avance} color="success" />
      </Card>

      <Alert severity="info">
        El saldo pendiente no se carga a mano: se calcula como total del programa menos los pagos registrados.
      </Alert>

      <Card sx={{ overflow: 'hidden' }}>
        <Box sx={{ p: '20px 24px 16px' }}>
          <Typography variant="h4" component="h2">Estado de cuenta · {nombrePrograma}</Typography>
        </Box>
        {cuotas.length === 0 && !isLoading ? (
          <Typography sx={{ px: 3, pb: 3, fontSize: 14, color: 'text.secondary' }}>
            El viaje todavía no tiene plan de cuotas. Cargalo desde el viaje con “Editar plan”.
          </Typography>
        ) : (
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Cuota</TableCell>
                  <TableCell>Vencimiento</TableCell>
                  <TableCell align="right">Monto</TableCell>
                  <TableCell align="right">Pagado</TableCell>
                  <TableCell align="right">Saldo</TableCell>
                  <TableCell>Estado</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {cuotas.map((c) => (
                  <TableRow key={c.idCuota}>
                    <TableCell sx={{ fontWeight: 600 }}>Cuota {c.numeroCuota}{c.numeroCuota === 1 ? ' · inicial' : ''}</TableCell>
                    <TableCell>{formatFecha(c.fechaVencimiento)}</TableCell>
                    <TableCell align="right">{formatMonto(c.monto)}</TableCell>
                    <TableCell align="right">{formatMonto(c.aplicado)}</TableCell>
                    <TableCell align="right" sx={{ fontWeight: 600 }}>{formatMonto(c.saldo)}</TableCell>
                    <TableCell><ChipCuota estado={c.estado} vencimiento={c.fechaVencimiento} /></TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Card>

      <Card sx={{ overflow: 'hidden' }}>
        <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ p: '20px 24px 16px' }} gap={2} flexWrap="wrap">
          <Stack direction="row" alignItems="center" gap={1.25}>
            <Typography variant="h4" component="h2">Historial de pagos</Typography>
            <Chip label="Solo pagos registrados" />
          </Stack>
          {isEditor && (
            <Button variant="contained" startIcon={<AddIcon />} onClick={() => setRegistrar(true)}>
              Registrar pago
            </Button>
          )}
        </Stack>
        {pagosViaje.length === 0 ? (
          <Typography sx={{ px: 3, pb: 3, fontSize: 14, color: 'text.secondary' }}>Todavía no hay pagos registrados en este viaje.</Typography>
        ) : (
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Pago</TableCell>
                  <TableCell>Fecha de pago</TableCell>
                  <TableCell align="right">Monto abonado</TableCell>
                  <TableCell>Medio de pago</TableCell>
                  <TableCell align="right" />
                </TableRow>
              </TableHead>
              <TableBody>
                {pagosViaje.map((p, i) => (
                  <TableRow key={p.idPago}>
                    <TableCell sx={{ fontWeight: 600 }}>Pago {i + 1}</TableCell>
                    <TableCell>{formatFecha(p.fechaPago)}</TableCell>
                    <TableCell align="right" sx={{ fontWeight: 600, color: `${colorTokens.success.main} !important` }}>
                      {formatMonto(p.montoAbonado)}
                    </TableCell>
                    <TableCell>{medio(p)}</TableCell>
                    <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                      {variante === 'pagos' ? (
                        <>
                          <Button size="small" onClick={() => window.open(rutaImprimirRecibo(p.idPago), '_blank')} sx={{ color: 'primary.main' }}>
                            Recibo
                          </Button>
                          {isEditor && <Button size="small" onClick={() => setCorregir(p)}>Corregir</Button>}
                        </>
                      ) : (
                        <>
                          <Tooltip title="Imprimir recibo">
                            <IconButton size="small" onClick={() => window.open(rutaImprimirRecibo(p.idPago), '_blank')}>
                              <PrintOutlinedIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                          {isEditor && (
                            <Tooltip title="Corregir pago">
                              <IconButton size="small" onClick={() => setCorregir(p)}>
                                <EditOutlinedIcon fontSize="small" />
                              </IconButton>
                            </Tooltip>
                          )}
                        </>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Card>

      <DialogoPago
        open={registrarAbierto || !!corregir}
        onClose={() => {
          cerrarRegistrar();
          setCorregir(null);
        }}
        pasajero={pasajero}
        viajes={viajes}
        idViajeInicial={viajeActual.idViaje}
        pago={corregir}
      />
    </Stack>
  );
};

export default EstadoCuentaPasajero;

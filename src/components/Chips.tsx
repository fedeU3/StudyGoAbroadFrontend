import { Chip, ChipProps } from '@mui/material';
import dayjs from 'dayjs';
import { AlertaMorosidad, Estado, EstadoCuota } from '../lib/responses/comunes';
import { TipoVuelo } from '../lib/responses/vuelos';
import { plural } from '../lib/utils/format';

/** Cuotas: "Al día" / "Debe 1 mes" (amarillo) / "Debe 5 meses" (rojo) */
export const ChipMorosidad = ({ alerta, meses, sx }: { alerta?: AlertaMorosidad; meses?: number; sx?: ChipProps['sx'] }) => {
  if (!alerta) return <Chip label="—" sx={sx} />;
  if (alerta === 'AL_DIA') return <Chip color="success" label="Al día" sx={sx} />;
  return (
    <Chip
      color={alerta === 'ROJO' ? 'error' : 'warning'}
      label={`Debe ${plural(meses ?? 0, 'mes', 'meses')}`}
      sx={sx}
    />
  );
};

export const textoMorosidad = (alerta?: AlertaMorosidad, meses?: number) =>
  !alerta ? '—' : alerta === 'AL_DIA' ? 'Al día' : `Debe ${plural(meses ?? 0, 'mes', 'meses')}`;

export const ChipEstado = ({ estado }: { estado: Estado }) =>
  estado === 'A' ? <Chip color="success" label="Activo" /> : <Chip color="error" label="Dado de baja" />;

export const ChipTipoVuelo = ({ tipo }: { tipo: TipoVuelo }) =>
  tipo === 'I' ? <Chip color="primary" label="Internacional" /> : <Chip color="info" label="Nacional" />;

const ETIQUETA_CUOTA: Record<EstadoCuota, { label: string; color: ChipProps['color'] }> = {
  PAGADA: { label: 'Pagada', color: 'success' },
  PARCIAL: { label: 'Parcial', color: 'warning' },
  PENDIENTE: { label: 'Pendiente', color: 'default' },
  VENCIDA: { label: 'Vencida', color: 'error' },
};

/** Estado de una cuota. Una cuota parcial con vencimiento pasado se muestra "Parcial · vencida". */
export const ChipCuota = ({ estado, vencimiento }: { estado: EstadoCuota; vencimiento?: string }) => {
  const vencida = vencimiento && dayjs(vencimiento).isBefore(dayjs(), 'day');
  if (estado === 'PARCIAL' && vencida) return <Chip color="error" label="Parcial · vencida" />;
  const e = ETIQUETA_CUOTA[estado];
  return <Chip color={e.color} label={e.label} />;
};

export const diasHasta = (fecha: string) => dayjs(fecha).startOf('day').diff(dayjs().startOf('day'), 'day');

/** Días para considerar que un pasaporte está "por vencer" */
export const DIAS_POR_VENCER = 90;

/**
 * Pasaporte de un pasajero.
 * - limite: fecha de la vuelta (o de la salida) del viaje. Si vence antes, se avisa.
 */
export const estadoPasaporte = (vencimiento?: string | null, limite?: string | null) => {
  if (!vencimiento) return { label: 'Sin cargar', color: 'default' as const, nivel: 'sin' as const };
  const dias = diasHasta(vencimiento);
  if (dias < 0) return { label: 'Vencido', color: 'error' as const, nivel: 'vencido' as const };
  if (limite && dayjs(vencimiento).isBefore(dayjs(limite), 'day'))
    return { label: 'Vence antes de la vuelta', color: 'warning' as const, nivel: 'antes' as const };
  if (dias <= DIAS_POR_VENCER)
    return { label: `Vence en ${plural(dias, 'día')}`, color: 'warning' as const, nivel: 'pronto' as const };
  return { label: 'Vigente', color: 'success' as const, nivel: 'vigente' as const };
};

import dayjs from 'dayjs';
import { SIMBOLO_MONEDA } from '../constants/negocio';

const numero = (valor: string | number | null | undefined) => Number(valor ?? 0);

/** "US$ 1.150" o "US$ 1.150,50": sin decimales si el monto es entero */
export const formatMonto = (valor: string | number | null | undefined, decimales?: boolean) => {
  const n = numero(valor);
  const conDecimales = decimales ?? !Number.isInteger(n);
  return `${SIMBOLO_MONEDA} ${n.toLocaleString('es-AR', {
    minimumFractionDigits: conDecimales ? 2 : 0,
    maximumFractionDigits: conDecimales ? 2 : 0,
  })}`;
};

/** Monto sin símbolo, para tablas impresas: "1.150" */
export const formatNumero = (valor: string | number | null | undefined, decimales = false) =>
  numero(valor).toLocaleString('es-AR', {
    minimumFractionDigits: decimales ? 2 : 0,
    maximumFractionDigits: 2,
  });

export const formatFecha = (fecha?: string | Date | null) =>
  fecha ? dayjs(fecha).format('DD/MM/YYYY') : '—';

export const formatFechaHora = (fecha?: string | Date | null) =>
  fecha ? dayjs(fecha).format('DD/MM/YYYY HH:mm') : '—';

/** 42318907 → 42.318.907 */
export const formatDni = (dni?: string | null) =>
  dni ? dni.replace(/\B(?=(\d{3})+(?!\d))/g, '.') : '—';

export const iniciales = (...partes: (string | null | undefined)[]) =>
  partes
    .filter(Boolean)
    .map((p) => (p as string).trim()[0] ?? '')
    .join('')
    .slice(0, 2)
    .toUpperCase();

export const nombreCompleto = (p: { nombres: string; apellido: string }) =>
  `${p.nombres} ${p.apellido}`;

export const edad = (fechaNacimiento: string) => dayjs().diff(dayjs(fechaNacimiento), 'year');

/** Convierte "1.150,50" o "1150.5" al formato del back: "1150.50" */
export const montoAString = (valor: string | number) => {
  if (typeof valor === 'number') return valor.toFixed(2);
  const limpio = valor.trim().replace(/\./g, '').replace(',', '.');
  const n = Number(limpio);
  return Number.isFinite(n) ? n.toFixed(2) : valor;
};

/** Formatea un monto para mostrarlo en un input: 1150 → "1.150,00" */
export const montoAInput = (valor: string | number | null | undefined) =>
  numero(valor).toLocaleString('es-AR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export const esMontoValido = (valor: string) => {
  const n = Number(montoAString(valor));
  return Number.isFinite(n) && n > 0;
};

/** Fecha de hoy como YYYY-MM-DD */
export const hoyISO = () => dayjs().format('YYYY-MM-DD');

/** Pluraliza: plural(3, 'pasajero') → "3 pasajeros" */
export const plural = (n: number, singular: string, pluralTexto = `${singular}s`) =>
  `${n} ${n === 1 ? singular : pluralTexto}`;

/** "las cuotas 5 y 6" / "la cuota 5" / "las cuotas 4, 5 y 6" */
export const listaConY = (items: (string | number)[]) => {
  if (items.length <= 1) return items.join('');
  return `${items.slice(0, -1).join(', ')} y ${items[items.length - 1]}`;
};

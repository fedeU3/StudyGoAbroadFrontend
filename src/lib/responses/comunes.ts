// Tipos compartidos por varias respuestas del backend

/** A = Activo, B = Baja */
export type Estado = 'A' | 'B';

/** Decimal como string, por ejemplo "1500.00" */
export type Monto = string;

/** Fecha sin hora: YYYY-MM-DD */
export type Fecha = string;

export type AlertaMorosidad = 'AL_DIA' | 'AMARILLO' | 'ROJO';

export type EstadoInfo = 'COMPLETA' | 'BASICA' | 'INCOMPLETA';

export type EstadoCuota = 'PAGADA' | 'PARCIAL' | 'PENDIENTE' | 'VENCIDA';

export type Moneda = 'GBP';

export interface IPaginado<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
}

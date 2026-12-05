import { Moneda, Monto } from './comunes';

export interface IDashboardResponse {
  pasajerosActivos: number;
  programasDisponibles: number;
  proximosViajes: number;
  proximosVuelos: number;
  pagos: {
    mesActual: { cantidad: number; monto: Monto };
    total: { cantidad: number; monto: Monto };
  };
  pasaportesPorVencer: number;
  morosidad: { amarillo: number; rojo: number };
  saldoPendiente: { total: Monto; vencido: Monto; moneda: Moneda };
}

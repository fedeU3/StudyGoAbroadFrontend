import { AlertaMorosidad, Estado, EstadoCuota, Fecha, Moneda, Monto } from './comunes';

export interface ICuotaViajeResponse {
  idCuota: number;
  idViaje: number;
  numeroCuota: number;
  monto: Monto;
  fechaVencimiento: Fecha;
  estado: Estado;
}

export interface IPlanCuotasResponse {
  idViaje: number;
  items: ICuotaViajeResponse[];
  totalPlan: Monto;
  montoTotalViaje: Monto;
  advertencias?: string[];
}

export interface ICuotaEstadoCuentaResponse {
  idCuota: number;
  numeroCuota: number;
  monto: Monto;
  fechaVencimiento: Fecha;
  aplicado: Monto;
  saldo: Monto;
  estado: EstadoCuota;
}

export interface IEstadoCuentaResponse {
  idViaje: number;
  idPasajero: number;
  cuotas: ICuotaEstadoCuentaResponse[];
  totalPlan: Monto;
  totalAbonado: Monto;
  saldo: Monto;
  moneda: Moneda;
  mesesAdeudados: number;
  alertaMorosidad: AlertaMorosidad;
}

export interface ISaldoInscripcionResponse {
  idPasajero: number;
  idViaje: number;
  nombrePrograma: string;
  totalPlan: Monto;
  totalAbonado: Monto;
  saldo: Monto;
  saldoVencido: Monto;
  mesesAdeudados: number;
  alertaMorosidad: AlertaMorosidad;
}

export interface ICuotaDelMesResponse extends ICuotaEstadoCuentaResponse {
  idViaje: number;
  nombrePrograma: string;
}

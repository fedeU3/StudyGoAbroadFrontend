import { Estado, Fecha, Moneda, Monto } from './comunes';

export interface IPagoResponse {
  idPago: number;
  idPasajero: number;
  idViaje: number | null;
  idMedioDePago: number;
  numeroCuota: number | null;
  montoAbonado: Monto;
  /** ISO 8601 */
  fechaPago: string;
  medioDePago?: {
    idMedioDePago: number;
    medioDePago: string;
    estado?: Estado;
  };
}

export interface IPagosPasajeroResponse {
  items: IPagoResponse[];
  totalAbonado: Monto;
}

export interface IReciboResponse {
  numeroRecibo: number;
  fechaPago: string;
  montoAbonado: Monto;
  moneda: Moneda;
  medioDePago: { idMedioDePago: number; medioDePago: string };
  pasajero: {
    idPasajero: number;
    nombres: string;
    apellido: string;
    dni: string;
    institucion?: { idInstitucion: number; institucion: string };
  };
  viaje: {
    idViaje: number;
    fechaSalida: Fecha;
    programa: { idPrograma: number; nombrePrograma: string };
  } | null;
  cuotasCubiertas: {
    idCuota: number;
    numeroCuota: number;
    monto: Monto;
    fechaVencimiento: Fecha;
    aplicado: Monto;
    saldoCuota: Monto;
  }[];
  estadoCuenta: { totalPlan: Monto; totalAbonado: Monto; saldo: Monto } | null;
}

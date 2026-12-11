import { Estado, Fecha, IPaginado, Moneda, Monto } from './comunes';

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

export interface ICuotaCubiertaResponse {
  idCuota: number;
  numeroCuota: number;
  monto: Monto;
  fechaVencimiento: Fecha;
  /** Parte de la cuota que cubre el pago */
  aplicado: Monto;
  /** Lo que le falta a la cuota después del pago */
  saldoCuota: Monto;
}

/** Pago del listado general (GET /pagos) */
export interface IPagoListadoResponse extends IPagoResponse {
  medioDePago: { idMedioDePago: number; medioDePago: string };
  pasajero: {
    idPasajero: number;
    nombres: string;
    apellido: string;
    dni: string;
    estado: Estado;
    institucion: { idInstitucion: number; institucion: string } | null;
  };
  /** null en los pagos cargados antes del plan de cuotas */
  viaje: {
    idViaje: number;
    fechaSalida: Fecha;
    programa: { idPrograma: number; nombrePrograma: string };
  } | null;
  cuotasCubiertas: ICuotaCubiertaResponse[];
}

export interface IPagosPaginadosResponse extends IPaginado<IPagoListadoResponse> {
  /** Suma de todos los pagos que pasan los filtros, no solo los de la página */
  totalCobrado: Monto;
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

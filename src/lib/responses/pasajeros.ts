import { AlertaMorosidad, Estado, EstadoInfo, Fecha, Moneda, Monto, IPaginado } from './comunes';
import { ICiudadResponse, IProvinciaResponse } from './catalogos';
import { ICuotaDelMesResponse, ISaldoInscripcionResponse } from './cuotas';
import { IPagoResponse } from './pagos';
import { IPasaporteResponse } from './pasaportes';
import { IViajeResponse } from './viajes';

export type TipoAutorizacion = 'MIGRACIONES' | 'ESCRIBANIA';
export type TipoContacto = 'PADRE' | 'MADRE' | 'TUTOR';

export interface IPasajeroResponse {
  idPasajero: number;
  idFactura: string;
  idPasaporte: number | null;
  idProvincia: number;
  idCiudad: number;
  idInstitucion: number;
  nombres: string;
  apellido: string;
  dni: string;
  fechaNacimiento: Fecha;
  nacionalidad: string;
  domicilio: string;
  email: string;
  linkETA: string | null;
  etaHecha: boolean;
  linkAutorizacion: string | null;
  tipoAutorizacion: TipoAutorizacion | null;
  autorizacionHecha: boolean;
  asistenciaViajero: string | null;
  asistenciaHecha: boolean;
  estado: Estado;
  institucion?: { idInstitucion: number; institucion: string };
  estadoInfo?: EstadoInfo;
  camposFaltantes?: string[];
  mesesAdeudados?: number;
  alertaMorosidad?: AlertaMorosidad;
  pagosDelMes?: ICuotaDelMesResponse[];
}

export interface IPasajerosPaginadosResponse extends IPaginado<IPasajeroResponse> {
  totalMes?: { esperado: Monto; cobrado: Monto; pendiente: Monto };
}

export interface IContactoPasajeroResponse {
  idContacto: number;
  idPasajero: number;
  tipo: TipoContacto;
  nombres: string;
  apellido: string;
  celular: string;
  email: string | null;
  domicilio: string | null;
  ocupacionLaboral: string | null;
  estado: Estado;
}

export interface IPasajeroDetalleResponse extends IPasajeroResponse {
  alergia: string | null;
  dieta: string | null;
  pasaporte: IPasaporteResponse | null;
  provincia?: IProvinciaResponse;
  ciudad?: ICiudadResponse;
  viajes: IViajeResponse[];
  pagos: IPagoResponse[];
  contactos: IContactoPasajeroResponse[];
  estadoCuenta?: { moneda: Moneda; inscripciones: ISaldoInscripcionResponse[] };
}

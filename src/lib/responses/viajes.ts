import { AlertaMorosidad, Estado } from './comunes';
import { IPasaporteResponse } from './pasaportes';
import { IProgramaDetalleResponse } from './programas';
import { IVueloResponse } from './vuelos';

export interface IViajeResponse {
  idViaje: number;
  idPrograma: number;
  /** YYYY-MM-DD */
  fechaSalida: string;
  fechaSalidaTentativa: boolean;
  idVueloInternacionalIda: number | null;
  idVueloInternacionalVuelta: number | null;
  idVueloNacionalIda: number | null;
  idVueloNacionalVuelta: number | null;
  /** Nombre del alojamiento entre vuelos, si lo hay */
  alojamientoEntreVuelos: string | null;
  cantidadPasajeros: number;
  programa?: IProgramaDetalleResponse;
  vueloInternacionalIda?: IVueloResponse | null;
  vueloInternacionalVuelta?: IVueloResponse | null;
  vueloNacionalIda?: IVueloResponse | null;
  vueloNacionalVuelta?: IVueloResponse | null;
}

export interface IPasajeroEnViajeResponse {
  idPasajero: number;
  nombres: string;
  apellido: string;
  dni: string;
  email: string;
  estado: Estado;
  institucion?: { idInstitucion: number; institucion: string };
  pasaporte: IPasaporteResponse | null;
  mesesAdeudados: number;
  alertaMorosidad: AlertaMorosidad;
}

export interface IViajeDetalleResponse extends IViajeResponse {
  pasajeros: IPasajeroEnViajeResponse[];
}

export interface IViajeConAdvertenciasResponse extends IViajeDetalleResponse {
  advertencias?: string[];
}

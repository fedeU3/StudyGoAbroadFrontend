import { IAeropuertoResponse } from './catalogos';

export type TipoVuelo = 'I' | 'N';

export interface IVueloResponse {
  idVuelo: number;
  idAeropuertoOrigen: number;
  idAeropuertoDestino: number;
  numeroVuelo: string;
  tipoVuelo: TipoVuelo;
  /** ISO 8601 con hora */
  fecha: string;
  aerolinea: string;
  mismaReserva: boolean;
  aeropuertoOrigen?: IAeropuertoResponse;
  aeropuertoDestino?: IAeropuertoResponse;
}

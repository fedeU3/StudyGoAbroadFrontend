import { TipoVuelo } from '../responses/vuelos';

export interface VueloDTO {
  numeroVuelo: string;
  tipoVuelo: TipoVuelo;
  fecha: string;
  idAeropuertoOrigen: number;
  idAeropuertoDestino: number;
  aerolinea: string;
  mismaReserva?: boolean;
}

export type UpdateVueloDTO = Partial<VueloDTO>;

export interface VuelosQuery {
  desde?: string;
  hasta?: string;
  idAeropuerto?: number;
  numeroVuelo?: string;
  aerolinea?: string;
  page?: number;
  limit?: number;
}

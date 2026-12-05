import { Estado, Fecha } from './comunes';
import { IPaisResponse } from './catalogos';

export interface IPasaporteResponse {
  idPasaporte: number;
  idPaisEmisor: number;
  numeroPasaporte: string;
  fechaEmision: Fecha;
  fechaVencimiento: Fecha;
  estado: Estado;
  paisEmisor?: IPaisResponse;
}

export interface IPasaportePorVencerResponse extends IPasaporteResponse {
  vencido: boolean;
  pasajero: {
    idPasajero: number;
    nombres: string;
    apellido: string;
    dni: string;
  };
}

import axios from 'axios';
import { AeropuertoDTO } from '../dto/catalogos';
import {
  IAeropuertoResponse,
  ICiudadResponse,
  IPaisResponse,
  IProvinciaResponse,
  ITipoProgramaResponse,
} from '../responses/catalogos';

export const httpGETPaises = () => axios.get<IPaisResponse[]>('/paises');

export const httpGETProvincias = () => axios.get<IProvinciaResponse[]>('/provincias');

export const httpGETCiudades = () => axios.get<ICiudadResponse[]>('/ciudades');

export const httpGETTiposProgramas = () => axios.get<ITipoProgramaResponse[]>('/tipos-programas');

export const httpGETAeropuertos = () => axios.get<IAeropuertoResponse[]>('/aeropuertos');

export const httpPOSTAeropuerto = (data: AeropuertoDTO) =>
  axios.post<IAeropuertoResponse>('/aeropuertos', data);

export const httpPATCHAeropuerto = (id: number, data: Partial<AeropuertoDTO>) =>
  axios.patch<IAeropuertoResponse>(`/aeropuertos/${id}`, data);

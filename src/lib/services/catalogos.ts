import axios from 'axios';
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

export const httpPOSTAeropuerto = (aeropuerto: string) =>
  axios.post<IAeropuertoResponse>('/aeropuertos', { aeropuerto });

export const httpPATCHAeropuerto = (id: number, aeropuerto: string) =>
  axios.patch<IAeropuertoResponse>(`/aeropuertos/${id}`, { aeropuerto });

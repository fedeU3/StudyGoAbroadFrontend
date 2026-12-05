import axios from 'axios';
import {
  ContactoPasajeroDTO,
  CreatePasajeroDTO,
  PasajerosQuery,
  PasaporteDTO,
  UpdateContactoPasajeroDTO,
  UpdatePasajeroDTO,
} from '../dto/pasajeros';
import {
  IContactoPasajeroResponse,
  IPasajeroDetalleResponse,
  IPasajeroResponse,
  IPasajerosPaginadosResponse,
} from '../responses/pasajeros';
import { IPasaportePorVencerResponse, IPasaporteResponse } from '../responses/pasaportes';
import { IViajeResponse } from '../responses/viajes';

export const httpGETPasajeros = (params: PasajerosQuery = {}) =>
  axios.get<IPasajerosPaginadosResponse>('/pasajeros', { params });

export const httpGETPasajero = (id: number) =>
  axios.get<IPasajeroDetalleResponse>(`/pasajeros/${id}`);

export const httpPOSTPasajero = (data: CreatePasajeroDTO) =>
  axios.post<IPasajeroResponse>('/pasajeros', data);

export const httpPATCHPasajero = (id: number, data: UpdatePasajeroDTO) =>
  axios.patch<IPasajeroResponse>(`/pasajeros/${id}`, data);

export const httpGETViajesPasajero = (id: number) =>
  axios.get<IViajeResponse[]>(`/pasajeros/${id}/viajes`);

export const httpPOSTContacto = (id: number, data: ContactoPasajeroDTO) =>
  axios.post<IContactoPasajeroResponse>(`/pasajeros/${id}/contactos`, data);

export const httpPATCHContacto = (id: number, idContacto: number, data: UpdateContactoPasajeroDTO) =>
  axios.patch<IContactoPasajeroResponse>(`/pasajeros/${id}/contactos/${idContacto}`, data);

export const httpPOSTPasaporte = (id: number, data: PasaporteDTO) =>
  axios.post<IPasaporteResponse>(`/pasajeros/${id}/pasaporte`, data);

export const httpPATCHPasaporte = (id: number, data: Partial<PasaporteDTO>) =>
  axios.patch<IPasaporteResponse>(`/pasajeros/${id}/pasaporte`, data);

export const httpGETPasaportesPorVencer = (dias: number) =>
  axios.get<IPasaportePorVencerResponse[]>('/pasaportes/por-vencer', { params: { dias } });

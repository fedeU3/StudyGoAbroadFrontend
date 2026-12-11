import axios from 'axios';
import { CreatePagoDTO, PagosQuery, UpdatePagoDTO } from '../dto/pagos';
import {
  IPagoResponse,
  IPagosPaginadosResponse,
  IPagosPasajeroResponse,
  IReciboResponse,
} from '../responses/pagos';

export const httpGETPagos = (params: PagosQuery) =>
  axios.get<IPagosPaginadosResponse>('/pagos', { params });

export const httpGETPagosPasajero = (idPasajero: number) =>
  axios.get<IPagosPasajeroResponse>(`/pasajeros/${idPasajero}/pagos`);

export const httpPOSTPago = (idPasajero: number, data: CreatePagoDTO) =>
  axios.post<IPagoResponse>(`/pasajeros/${idPasajero}/pagos`, data);

export const httpPATCHPago = (idPago: number, data: UpdatePagoDTO) =>
  axios.patch<IPagoResponse>(`/pagos/${idPago}`, data);

export const httpGETRecibo = (idPago: number) => axios.get<IReciboResponse>(`/pagos/${idPago}/recibo`);

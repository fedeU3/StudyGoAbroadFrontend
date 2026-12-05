import axios from 'axios';
import {
  CreateViajeDTO,
  CuotaViajeDTO,
  GenerarPlanDTO,
  UpdateCuotaViajeDTO,
  UpdateViajeDTO,
  ViajesQuery,
} from '../dto/viajes';
import { IPaginado } from '../responses/comunes';
import { IEstadoCuentaResponse, IPlanCuotasResponse } from '../responses/cuotas';
import {
  IViajeConAdvertenciasResponse,
  IViajeDetalleResponse,
  IViajeResponse,
} from '../responses/viajes';

export const httpGETViajes = (params: ViajesQuery = {}) =>
  axios.get<IPaginado<IViajeResponse>>('/viajes', { params });

export const httpGETViaje = (id: number) => axios.get<IViajeDetalleResponse>(`/viajes/${id}`);

export const httpPOSTViaje = (data: CreateViajeDTO) =>
  axios.post<IViajeConAdvertenciasResponse>('/viajes', data);

export const httpPATCHViaje = (id: number, data: UpdateViajeDTO) =>
  axios.patch<IViajeConAdvertenciasResponse>(`/viajes/${id}`, data);

export const httpPOSTPasajerosViaje = (id: number, idsPasajeros: number[]) =>
  axios.post<IViajeConAdvertenciasResponse>(`/viajes/${id}/pasajeros`, { idsPasajeros });

export const httpDELETEPasajeroViaje = (id: number, idPasajero: number) =>
  axios.delete<IViajeDetalleResponse>(`/viajes/${id}/pasajeros/${idPasajero}`);

export const httpGETEstadoCuenta = (id: number, idPasajero: number) =>
  axios.get<IEstadoCuentaResponse>(`/viajes/${id}/pasajeros/${idPasajero}/estado-cuenta`);

export const httpGETCuotasViaje = (id: number) =>
  axios.get<IPlanCuotasResponse>(`/viajes/${id}/cuotas`);

export const httpPOSTCuotaViaje = (id: number, data: CuotaViajeDTO) =>
  axios.post<IPlanCuotasResponse>(`/viajes/${id}/cuotas`, data);

export const httpPOSTGenerarPlan = (id: number, data: GenerarPlanDTO) =>
  axios.post<IPlanCuotasResponse>(`/viajes/${id}/cuotas/generar`, data);

export const httpPATCHCuotaViaje = (id: number, idCuota: number, data: UpdateCuotaViajeDTO) =>
  axios.patch<IPlanCuotasResponse>(`/viajes/${id}/cuotas/${idCuota}`, data);

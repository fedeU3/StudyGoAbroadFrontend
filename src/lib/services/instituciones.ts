import axios from 'axios';
import { InstitucionDTO, InstitucionesQuery, UpdateInstitucionDTO } from '../dto/instituciones';
import { IInstitucionDetalleResponse, IInstitucionResponse } from '../responses/instituciones';
import { IPasajeroResponse } from '../responses/pasajeros';

export const httpGETInstituciones = (params: InstitucionesQuery = {}) =>
  axios.get<IInstitucionResponse[]>('/instituciones', { params });

export const httpGETInstitucion = (id: number) =>
  axios.get<IInstitucionDetalleResponse>(`/instituciones/${id}`);

export const httpGETPasajerosInstitucion = (id: number) =>
  axios.get<IPasajeroResponse[]>(`/instituciones/${id}/pasajeros`);

export const httpPOSTInstitucion = (data: InstitucionDTO) =>
  axios.post<IInstitucionResponse>('/instituciones', data);

export const httpPATCHInstitucion = (id: number, data: UpdateInstitucionDTO) =>
  axios.patch<IInstitucionResponse>(`/instituciones/${id}`, data);

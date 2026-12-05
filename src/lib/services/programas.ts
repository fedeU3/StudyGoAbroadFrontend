import axios from 'axios';
import { ProgramaDTO, ProgramasQuery, UpdateProgramaDTO } from '../dto/programas';
import { IProgramaDetalleResponse, IProgramaResponse } from '../responses/programas';
import { IViajeResponse } from '../responses/viajes';

export const httpGETProgramas = (params: ProgramasQuery = {}) =>
  axios.get<IProgramaDetalleResponse[]>('/programas', { params });

export const httpGETPrograma = (id: number) =>
  axios.get<IProgramaDetalleResponse>(`/programas/${id}`);

export const httpGETViajesPrograma = (id: number) =>
  axios.get<IViajeResponse[]>(`/programas/${id}/viajes`);

export const httpPOSTPrograma = (data: ProgramaDTO) =>
  axios.post<IProgramaResponse>('/programas', data);

export const httpPATCHPrograma = (id: number, data: UpdateProgramaDTO) =>
  axios.patch<IProgramaResponse>(`/programas/${id}`, data);

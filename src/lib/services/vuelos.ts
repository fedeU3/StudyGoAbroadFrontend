import axios from 'axios';
import { UpdateVueloDTO, VueloDTO, VuelosQuery } from '../dto/vuelos';
import { IPaginado } from '../responses/comunes';
import { IVueloResponse } from '../responses/vuelos';

export const httpGETVuelos = (params: VuelosQuery = {}) =>
  axios.get<IPaginado<IVueloResponse>>('/vuelos', { params });

export const httpPOSTVuelo = (data: VueloDTO) => axios.post<IVueloResponse>('/vuelos', data);

export const httpPATCHVuelo = (id: number, data: UpdateVueloDTO) =>
  axios.patch<IVueloResponse>(`/vuelos/${id}`, data);

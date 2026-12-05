import { useQuery } from '@tanstack/react-query';
import { AxiosError, AxiosResponse } from 'axios';
import { InstitucionDTO, InstitucionesQuery, UpdateInstitucionDTO } from '../dto/instituciones';
import { IInstitucionDetalleResponse, IInstitucionResponse } from '../responses/instituciones';
import { IPasajeroResponse } from '../responses/pasajeros';
import {
  httpGETInstitucion,
  httpGETInstituciones,
  httpGETPasajerosInstitucion,
  httpPATCHInstitucion,
  httpPOSTInstitucion,
} from '../services/instituciones';
import { useMutacion } from './useMutacion';

export const useInstituciones = (params: InstitucionesQuery = {}) => {
  const { data, isLoading, error, refetch } = useQuery<
    AxiosResponse<IInstitucionResponse[]>,
    AxiosError
  >({ queryKey: ['instituciones', params], queryFn: () => httpGETInstituciones(params) });
  return { instituciones: data?.data ?? [], isLoading, error, refetch };
};

export const useInstitucion = (id: number) => {
  const { data, isLoading, error, refetch } = useQuery<
    AxiosResponse<IInstitucionDetalleResponse>,
    AxiosError
  >({ queryKey: ['instituciones', 'detalle', id], queryFn: () => httpGETInstitucion(id) });
  return { institucion: data?.data, isLoading, error, refetch };
};

export const usePasajerosInstitucion = (id: number) => {
  const { data, isLoading, error } = useQuery<AxiosResponse<IPasajeroResponse[]>, AxiosError>({
    queryKey: ['instituciones', 'pasajeros', id],
    queryFn: () => httpGETPasajerosInstitucion(id),
  });
  return { pasajeros: data?.data ?? [], isLoading, error };
};

export const useCrearInstitucion = () =>
  useMutacion((data: InstitucionDTO) => httpPOSTInstitucion(data), [['instituciones']]);

export const useEditarInstitucion = () =>
  useMutacion(
    ({ id, data }: { id: number; data: UpdateInstitucionDTO }) => httpPATCHInstitucion(id, data),
    [['instituciones'], ['pasajeros']],
  );

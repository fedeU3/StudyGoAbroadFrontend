import { useQuery } from '@tanstack/react-query';
import { AxiosError, AxiosResponse } from 'axios';
import { ProgramaDTO, ProgramasQuery, UpdateProgramaDTO } from '../dto/programas';
import { IProgramaDetalleResponse } from '../responses/programas';
import { IViajeResponse } from '../responses/viajes';
import {
  httpGETPrograma,
  httpGETProgramas,
  httpGETViajesPrograma,
  httpPATCHPrograma,
  httpPOSTPrograma,
} from '../services/programas';
import { useMutacion } from './useMutacion';

export const useProgramas = (params: ProgramasQuery = {}) => {
  const { data, isLoading, error, refetch } = useQuery<
    AxiosResponse<IProgramaDetalleResponse[]>,
    AxiosError
  >({ queryKey: ['programas', params], queryFn: () => httpGETProgramas(params) });
  return { programas: data?.data ?? [], isLoading, error, refetch };
};

export const usePrograma = (id: number) => {
  const { data, isLoading, error, refetch } = useQuery<
    AxiosResponse<IProgramaDetalleResponse>,
    AxiosError
  >({ queryKey: ['programas', 'detalle', id], queryFn: () => httpGETPrograma(id) });
  return { programa: data?.data, isLoading, error, refetch };
};

export const useViajesPrograma = (id: number) => {
  const { data, isLoading, error } = useQuery<AxiosResponse<IViajeResponse[]>, AxiosError>({
    queryKey: ['viajes', 'programa', id],
    queryFn: () => httpGETViajesPrograma(id),
  });
  return { viajes: data?.data ?? [], isLoading, error };
};

export const useCrearPrograma = () =>
  useMutacion((data: ProgramaDTO) => httpPOSTPrograma(data), [['programas'], ['dashboard']]);

export const useEditarPrograma = () =>
  useMutacion(
    ({ id, data }: { id: number; data: UpdateProgramaDTO }) => httpPATCHPrograma(id, data),
    [['programas'], ['viajes'], ['dashboard']],
  );

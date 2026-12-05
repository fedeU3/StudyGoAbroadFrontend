import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { AxiosError, AxiosResponse } from 'axios';
import { UpdateVueloDTO, VueloDTO, VuelosQuery } from '../dto/vuelos';
import { IPaginado } from '../responses/comunes';
import { IVueloResponse } from '../responses/vuelos';
import { httpGETVuelos, httpPATCHVuelo, httpPOSTVuelo } from '../services/vuelos';
import { useMutacion } from './useMutacion';

export const useVuelos = (params: VuelosQuery = {}) => {
  const { data, isLoading, isFetching, error, refetch } = useQuery<
    AxiosResponse<IPaginado<IVueloResponse>>,
    AxiosError
  >({
    queryKey: ['vuelos', params],
    queryFn: () => httpGETVuelos(params),
    placeholderData: keepPreviousData,
  });
  return {
    vuelos: data?.data.items ?? [],
    total: data?.data.total ?? 0,
    isLoading,
    isFetching,
    error,
    refetch,
  };
};

export const useCrearVuelo = () =>
  useMutacion((data: VueloDTO) => httpPOSTVuelo(data), [['vuelos']]);

export const useEditarVuelo = () =>
  useMutacion(
    ({ id, data }: { id: number; data: UpdateVueloDTO }) => httpPATCHVuelo(id, data),
    [['vuelos'], ['viajes'], ['pasajeros']],
  );

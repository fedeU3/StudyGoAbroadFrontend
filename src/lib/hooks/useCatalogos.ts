import { useQuery } from '@tanstack/react-query';
import { AxiosError, AxiosResponse } from 'axios';
import {
  IAeropuertoResponse,
  ICiudadResponse,
  IPaisResponse,
  IProvinciaResponse,
  ITipoProgramaResponse,
} from '../responses/catalogos';
import {
  httpGETAeropuertos,
  httpGETCiudades,
  httpGETPaises,
  httpGETProvincias,
  httpGETTiposProgramas,
  httpPATCHAeropuerto,
  httpPOSTAeropuerto,
} from '../services/catalogos';
import { AeropuertoDTO } from '../dto/catalogos';
import { useMutacion } from './useMutacion';

const catalogo = <T>(queryKey: string, queryFn: () => Promise<AxiosResponse<T[]>>) => ({
  queryKey: [queryKey],
  queryFn,
  staleTime: 5 * 60 * 1000,
});

export const usePaises = () => {
  const { data, isLoading, error } = useQuery<AxiosResponse<IPaisResponse[]>, AxiosError>(
    catalogo('paises', httpGETPaises),
  );
  return { paises: data?.data ?? [], isLoading, error };
};

export const useProvincias = () => {
  const { data, isLoading, error } = useQuery<AxiosResponse<IProvinciaResponse[]>, AxiosError>(
    catalogo('provincias', httpGETProvincias),
  );
  return { provincias: data?.data ?? [], isLoading, error };
};

export const useCiudades = () => {
  const { data, isLoading, error } = useQuery<AxiosResponse<ICiudadResponse[]>, AxiosError>(
    catalogo('ciudades', httpGETCiudades),
  );
  return { ciudades: data?.data ?? [], isLoading, error };
};

export const useTiposProgramas = () => {
  const { data, isLoading, error } = useQuery<AxiosResponse<ITipoProgramaResponse[]>, AxiosError>(
    catalogo('tipos-programas', httpGETTiposProgramas),
  );
  return { tiposProgramas: data?.data ?? [], isLoading, error };
};

export const useAeropuertos = () => {
  const { data, isLoading, error, refetch } = useQuery<
    AxiosResponse<IAeropuertoResponse[]>,
    AxiosError
  >(catalogo('aeropuertos', httpGETAeropuertos));
  return { aeropuertos: data?.data ?? [], isLoading, error, refetch };
};

export const useCrearAeropuerto = () =>
  useMutacion((data: AeropuertoDTO) => httpPOSTAeropuerto(data), [['aeropuertos']]);

// El código y el nombre se muestran en vuelos y viajes, así que también se invalidan
export const useEditarAeropuerto = () =>
  useMutacion(
    ({ id, data }: { id: number; data: Partial<AeropuertoDTO> }) => httpPATCHAeropuerto(id, data),
    [['aeropuertos'], ['vuelos'], ['viajes']],
  );

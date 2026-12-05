import { keepPreviousData, useQueries, useQuery } from '@tanstack/react-query';
import { AxiosError, AxiosResponse } from 'axios';
import {
  ContactoPasajeroDTO,
  CreatePasajeroDTO,
  PasajerosQuery,
  PasaporteDTO,
  UpdateContactoPasajeroDTO,
  UpdatePasajeroDTO,
} from '../dto/pasajeros';
import { IPasajeroDetalleResponse, IPasajerosPaginadosResponse } from '../responses/pasajeros';
import { IPasaportePorVencerResponse } from '../responses/pasaportes';
import {
  httpGETPasajero,
  httpGETPasajeros,
  httpGETPasaportesPorVencer,
  httpPATCHContacto,
  httpPATCHPasajero,
  httpPATCHPasaporte,
  httpPOSTContacto,
  httpPOSTPasajero,
  httpPOSTPasaporte,
} from '../services/pasajeros';
import { useMutacion } from './useMutacion';

export const usePasajeros = (params: PasajerosQuery = {}, habilitado = true) => {
  const { data, isLoading, isFetching, error, refetch } = useQuery<
    AxiosResponse<IPasajerosPaginadosResponse>,
    AxiosError
  >({
    queryKey: ['pasajeros', params],
    queryFn: () => httpGETPasajeros(params),
    placeholderData: keepPreviousData,
    enabled: habilitado,
  });
  return {
    pasajeros: data?.data.items ?? [],
    total: data?.data.total ?? 0,
    totalMes: data?.data.totalMes,
    isLoading,
    isFetching,
    error,
    refetch,
  };
};

export const usePasajero = (id: number) => {
  const { data, isLoading, error, refetch } = useQuery<
    AxiosResponse<IPasajeroDetalleResponse>,
    AxiosError
  >({ queryKey: ['pasajeros', 'detalle', id], queryFn: () => httpGETPasajero(id), enabled: !!id });
  return { pasajero: data?.data, isLoading, error, refetch };
};

/** Detalle de varios pasajeros a la vez (pasaporte, contactos, etc.) */
export const usePasajerosDetalle = (ids: number[], habilitado = true) =>
  useQueries({
    queries: ids.map((id) => ({
      queryKey: ['pasajeros', 'detalle', id],
      queryFn: () => httpGETPasajero(id),
      enabled: habilitado,
    })),
  }).map((q) => q.data?.data);

export const usePasaportesPorVencer = (dias: number) => {
  const { data, isLoading, error, refetch } = useQuery<
    AxiosResponse<IPasaportePorVencerResponse[]>,
    AxiosError
  >({ queryKey: ['pasaportes', dias], queryFn: () => httpGETPasaportesPorVencer(dias) });
  return { pasaportes: data?.data ?? [], isLoading, error, refetch };
};

const INVALIDAR = [['pasajeros'], ['viajes'], ['pasaportes'], ['dashboard'], ['instituciones']];

export const useCrearPasajero = () =>
  useMutacion((data: CreatePasajeroDTO) => httpPOSTPasajero(data), INVALIDAR);

export const useEditarPasajero = () =>
  useMutacion(
    ({ id, data }: { id: number; data: UpdatePasajeroDTO }) => httpPATCHPasajero(id, data),
    INVALIDAR,
  );

export const useCrearContacto = () =>
  useMutacion(
    ({ id, data }: { id: number; data: ContactoPasajeroDTO }) => httpPOSTContacto(id, data),
    INVALIDAR,
  );

export const useEditarContacto = () =>
  useMutacion(
    ({ id, idContacto, data }: { id: number; idContacto: number; data: UpdateContactoPasajeroDTO }) =>
      httpPATCHContacto(id, idContacto, data),
    INVALIDAR,
  );

export const useCrearPasaporte = () =>
  useMutacion(
    ({ id, data }: { id: number; data: PasaporteDTO }) => httpPOSTPasaporte(id, data),
    INVALIDAR,
  );

export const useEditarPasaporte = () =>
  useMutacion(
    ({ id, data }: { id: number; data: Partial<PasaporteDTO> }) => httpPATCHPasaporte(id, data),
    INVALIDAR,
  );

import { keepPreviousData, useQueries, useQuery } from '@tanstack/react-query';
import { AxiosError, AxiosResponse } from 'axios';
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
import { IViajeDetalleResponse, IViajeResponse } from '../responses/viajes';
import { httpGETViajesPasajero } from '../services/pasajeros';
import {
  httpDELETEPasajeroViaje,
  httpGETCuotasViaje,
  httpGETEstadoCuenta,
  httpGETViaje,
  httpGETViajes,
  httpPATCHCuotaViaje,
  httpPATCHViaje,
  httpPOSTCuotaViaje,
  httpPOSTGenerarPlan,
  httpPOSTPasajerosViaje,
  httpPOSTViaje,
} from '../services/viajes';
import { useMutacion } from './useMutacion';

export const useViajes = (params: ViajesQuery = {}) => {
  const { data, isLoading, isFetching, error, refetch } = useQuery<
    AxiosResponse<IPaginado<IViajeResponse>>,
    AxiosError
  >({
    queryKey: ['viajes', params],
    queryFn: () => httpGETViajes(params),
    placeholderData: keepPreviousData,
  });
  return {
    viajes: data?.data.items ?? [],
    total: data?.data.total ?? 0,
    isLoading,
    isFetching,
    error,
    refetch,
  };
};

export const useViaje = (id: number) => {
  const { data, isLoading, error, refetch } = useQuery<
    AxiosResponse<IViajeDetalleResponse>,
    AxiosError
  >({ queryKey: ['viajes', 'detalle', id], queryFn: () => httpGETViaje(id), enabled: !!id });
  return { viaje: data?.data, isLoading, error, refetch };
};

export const useViajesPasajero = (idPasajero: number) => {
  const { data, isLoading, error } = useQuery<AxiosResponse<IViajeResponse[]>, AxiosError>({
    queryKey: ['viajes', 'pasajero', idPasajero],
    queryFn: () => httpGETViajesPasajero(idPasajero),
    enabled: !!idPasajero,
  });
  return { viajes: data?.data ?? [], isLoading, error };
};

/** Varios viajes a la vez (detalle), por ejemplo para las tarjetas de la ficha del pasajero */
export const useViajesDetalle = (ids: number[]) =>
  useQueries({
    queries: ids.map((id) => ({
      queryKey: ['viajes', 'detalle', id],
      queryFn: () => httpGETViaje(id),
    })),
  }).map((q) => q.data?.data);

export const usePlanCuotas = (idViaje: number, habilitado = true) => {
  const { data, isLoading, error, refetch } = useQuery<
    AxiosResponse<IPlanCuotasResponse>,
    AxiosError
  >({
    queryKey: ['viajes', 'cuotas', idViaje],
    queryFn: () => httpGETCuotasViaje(idViaje),
    enabled: !!idViaje && habilitado,
  });
  return { plan: data?.data, isLoading, error, refetch };
};

export const useEstadoCuenta = (idViaje?: number | null, idPasajero?: number) => {
  const { data, isLoading, error } = useQuery<AxiosResponse<IEstadoCuentaResponse>, AxiosError>({
    queryKey: ['viajes', 'estado-cuenta', idViaje, idPasajero],
    queryFn: () => httpGETEstadoCuenta(idViaje as number, idPasajero as number),
    enabled: !!idViaje && !!idPasajero,
  });
  return { estadoCuenta: data?.data, isLoading, error };
};

/** Estados de cuenta de varios pasajeros del mismo viaje */
export const useEstadosCuenta = (idViaje: number, idsPasajeros: number[], habilitado = true) =>
  useQueries({
    queries: idsPasajeros.map((idPasajero) => ({
      queryKey: ['viajes', 'estado-cuenta', idViaje, idPasajero],
      queryFn: () => httpGETEstadoCuenta(idViaje, idPasajero),
      enabled: habilitado,
    })),
  }).map((q) => q.data?.data);

const INVALIDAR = [['viajes'], ['pasajeros'], ['programas'], ['dashboard'], ['pagos']];

export const useCrearViaje = () =>
  useMutacion((data: CreateViajeDTO) => httpPOSTViaje(data), INVALIDAR);

export const useEditarViaje = () =>
  useMutacion(
    ({ id, data }: { id: number; data: UpdateViajeDTO }) => httpPATCHViaje(id, data),
    INVALIDAR,
  );

export const useAgregarPasajerosViaje = () =>
  useMutacion(
    ({ id, idsPasajeros }: { id: number; idsPasajeros: number[] }) =>
      httpPOSTPasajerosViaje(id, idsPasajeros),
    INVALIDAR,
  );

export const useQuitarPasajeroViaje = () =>
  useMutacion(
    ({ id, idPasajero }: { id: number; idPasajero: number }) =>
      httpDELETEPasajeroViaje(id, idPasajero),
    INVALIDAR,
  );

export const useCrearCuota = () =>
  useMutacion(
    ({ id, data }: { id: number; data: CuotaViajeDTO }) => httpPOSTCuotaViaje(id, data),
    INVALIDAR,
  );

export const useEditarCuota = () =>
  useMutacion(
    ({ id, idCuota, data }: { id: number; idCuota: number; data: UpdateCuotaViajeDTO }) =>
      httpPATCHCuotaViaje(id, idCuota, data),
    INVALIDAR,
  );

export const useGenerarPlan = () =>
  useMutacion(
    ({ id, data }: { id: number; data: GenerarPlanDTO }) => httpPOSTGenerarPlan(id, data),
    INVALIDAR,
  );

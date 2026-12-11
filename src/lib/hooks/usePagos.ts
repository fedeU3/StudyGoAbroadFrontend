import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { AxiosError, AxiosResponse } from 'axios';
import { CreatePagoDTO, PagosQuery, UpdatePagoDTO } from '../dto/pagos';
import { IPagosPaginadosResponse, IPagosPasajeroResponse, IReciboResponse } from '../responses/pagos';
import {
  httpGETPagos,
  httpGETPagosPasajero,
  httpGETRecibo,
  httpPATCHPago,
  httpPOSTPago,
} from '../services/pagos';
import { useMutacion } from './useMutacion';

/** Listado general de pagos, con filtros y paginado */
export const usePagos = (params: PagosQuery = {}) => {
  const { data, isLoading, isFetching, error, refetch } = useQuery<
    AxiosResponse<IPagosPaginadosResponse>,
    AxiosError
  >({
    queryKey: ['pagos', 'listado', params],
    queryFn: () => httpGETPagos(params),
    placeholderData: keepPreviousData,
  });
  return {
    pagos: data?.data.items ?? [],
    total: data?.data.total ?? 0,
    totalCobrado: data?.data.totalCobrado ?? '0',
    isLoading,
    isFetching,
    error,
    refetch,
  };
};

export const usePagosPasajero = (idPasajero?: number) => {
  const { data, isLoading, error, refetch } = useQuery<
    AxiosResponse<IPagosPasajeroResponse>,
    AxiosError
  >({
    queryKey: ['pagos', idPasajero],
    queryFn: () => httpGETPagosPasajero(idPasajero as number),
    enabled: !!idPasajero,
  });
  return {
    pagos: data?.data.items ?? [],
    totalAbonado: data?.data.totalAbonado ?? '0',
    isLoading,
    error,
    refetch,
  };
};

export const useRecibo = (idPago: number) => {
  const { data, isLoading, error } = useQuery<AxiosResponse<IReciboResponse>, AxiosError>({
    queryKey: ['pagos', 'recibo', idPago],
    queryFn: () => httpGETRecibo(idPago),
  });
  return { recibo: data?.data, isLoading, error };
};

const INVALIDAR = [['pagos'], ['pasajeros'], ['viajes'], ['dashboard']];

export const useRegistrarPago = () =>
  useMutacion(
    ({ idPasajero, data }: { idPasajero: number; data: CreatePagoDTO }) =>
      httpPOSTPago(idPasajero, data),
    INVALIDAR,
  );

export const useCorregirPago = () =>
  useMutacion(
    ({ idPago, data }: { idPago: number; data: UpdatePagoDTO }) => httpPATCHPago(idPago, data),
    INVALIDAR,
  );

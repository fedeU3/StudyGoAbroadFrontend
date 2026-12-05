import { QueryKey, useMutation, useQueryClient } from '@tanstack/react-query';
import { AxiosError, AxiosResponse } from 'axios';

/**
 * useMutation que invalida las queries indicadas al terminar bien.
 * Los datos del dominio están muy relacionados (pasajeros, viajes, pagos), así que
 * se invalidan por prefijo.
 */
export const useMutacion = <TVars, TData = unknown>(
  mutationFn: (variables: TVars) => Promise<AxiosResponse<TData>>,
  invalidar: QueryKey[],
) => {
  const queryClient = useQueryClient();
  return useMutation<AxiosResponse<TData>, AxiosError, TVars>({
    mutationFn,
    onSuccess: () =>
      Promise.all(invalidar.map((queryKey) => queryClient.invalidateQueries({ queryKey }))),
  });
};

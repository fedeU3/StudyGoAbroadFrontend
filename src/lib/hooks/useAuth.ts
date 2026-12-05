import { useQuery } from '@tanstack/react-query';
import { AxiosError, AxiosResponse } from 'axios';
import { CambiarPasswordDTO, UpdateUsuarioDTO } from '../dto/auth';
import { IRolResponse, IUsuarioResponse } from '../responses/auth';
import {
  httpGETMe,
  httpGETRoles,
  httpGETUsuarios,
  httpPATCHPassword,
  httpPATCHUsuario,
} from '../services/auth';
import { useMutacion } from './useMutacion';

export const useMe = (habilitado: boolean) => {
  const { data, isLoading, error, refetch } = useQuery<AxiosResponse<IUsuarioResponse>, AxiosError>(
    { queryKey: ['auth', 'me'], queryFn: httpGETMe, enabled: habilitado },
  );
  return { usuario: data?.data, isLoading, error, refetch };
};

export const useUsuarios = () => {
  const { data, isLoading, error, refetch } = useQuery<
    AxiosResponse<IUsuarioResponse[]>,
    AxiosError
  >({ queryKey: ['usuarios'], queryFn: httpGETUsuarios });
  return { usuarios: data?.data ?? [], isLoading, error, refetch };
};

export const useRoles = () => {
  const { data, isLoading, error } = useQuery<AxiosResponse<IRolResponse[]>, AxiosError>({
    queryKey: ['roles'],
    queryFn: httpGETRoles,
    staleTime: Infinity,
  });
  return { roles: data?.data ?? [], isLoading, error };
};

export const useCambiarPassword = () =>
  useMutacion((data: CambiarPasswordDTO) => httpPATCHPassword(data), []);

export const useEditarUsuario = () =>
  useMutacion(
    ({ id, data }: { id: number; data: UpdateUsuarioDTO }) => httpPATCHUsuario(id, data),
    [['usuarios'], ['auth']],
  );

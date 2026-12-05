import React, { useCallback, useEffect, useState } from 'react';
import { AxiosError } from 'axios';
import { useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router';
import { LoginDTO } from '../../lib/dto/auth';
import { IUsuarioResponse } from '../../lib/responses/auth';
import { httpGETMe, httpPOSTLogin } from '../../lib/services/auth';
import { useMe } from '../../lib/hooks/useAuth';
import { ROUTES } from '../../lib/constants/routes';
import { EVENTO_SESION_EXPIRADA } from '../../lib/constants/eventos';

export interface AuthContextType {
  user?: IUsuarioResponse;
  /** EDITOR puede cargar, editar y dar de baja. LECTOR solo consulta. */
  isEditor: boolean;
  hasToken: boolean;
  isLoadingUser: boolean;
  /** Error de /auth/me que no es 401 (por ejemplo, el backend no responde) */
  errorUser?: AxiosError | null;
  reintentarUser: () => void;
  login: (data: LoginDTO) => Promise<void>;
  logout: () => void;
}

export const AuthContext = React.createContext<AuthContextType>({
  isEditor: false,
  hasToken: false,
  isLoadingUser: false,
  reintentarUser: () => {},
  login: async () => {},
  logout: () => {},
});

const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [hasToken, setHasToken] = useState(() => !!localStorage.getItem('token'));
  const { usuario, isLoading, error, refetch } = useMe(hasToken);

  const limpiarSesion = useCallback(() => {
    localStorage.removeItem('token');
    setHasToken(false);
    queryClient.clear();
  }, [queryClient]);

  // Ante un 401 de cualquier request (lo detecta el interceptor de providers) se cierra la sesión
  useEffect(() => {
    const alExpirar = () => {
      limpiarSesion();
      navigate(ROUTES.login.path, { replace: true });
    };
    window.addEventListener(EVENTO_SESION_EXPIRADA, alExpirar);
    return () => window.removeEventListener(EVENTO_SESION_EXPIRADA, alExpirar);
  }, [limpiarSesion, navigate]);

  // Por si el 401 de /auth/me llegó antes de registrar el listener
  useEffect(() => {
    if (error?.response?.status === 401) {
      limpiarSesion();
      navigate(ROUTES.login.path, { replace: true });
    }
  }, [error, limpiarSesion, navigate]);

  // POST /auth/login devuelve solo el token: los datos del usuario se piden a /auth/me
  const login = async (data: LoginDTO) => {
    const { data: respuesta } = await httpPOSTLogin(data);
    localStorage.setItem('token', respuesta.token);
    const me = await httpGETMe();
    queryClient.setQueryData(['auth', 'me'], me);
    setHasToken(true);
    navigate(ROUTES.inicio.path, { replace: true });
  };

  const logout = () => {
    limpiarSesion();
    navigate(ROUTES.login.path, { replace: true });
  };

  return (
    <AuthContext.Provider
      value={{
        user: hasToken ? usuario : undefined,
        isEditor: hasToken && usuario?.rol === 'EDITOR',
        hasToken,
        isLoadingUser: hasToken && isLoading,
        errorUser: error?.response?.status === 401 ? null : error,
        reintentarUser: () => refetch(),
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export default AuthProvider;

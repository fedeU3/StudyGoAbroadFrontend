import { AxiosError } from 'axios';

type ErrorBack = { message?: string | string[] };

/** Mensaje del backend (en español) o uno genérico */
export const mensajeDeError = (error: unknown, porDefecto = 'Ocurrió un error. Intentá de nuevo.') => {
  const axiosError = error as AxiosError<ErrorBack>;
  if (axiosError?.isAxiosError && !axiosError.response) {
    return 'No se pudo conectar con el servidor. Revisá tu conexión a internet.';
  }
  if (axiosError?.response?.status === 403) {
    return 'Tu usuario tiene permiso de solo lectura.';
  }
  const message = axiosError?.response?.data?.message;
  if (Array.isArray(message)) return message.join('. ');
  return message || porDefecto;
};

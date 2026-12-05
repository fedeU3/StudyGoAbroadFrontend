import axios from 'axios';
import { CambiarPasswordDTO, LoginDTO, UpdateUsuarioDTO } from '../dto/auth';
import { ILoginResponse, IRolResponse, IUsuarioResponse } from '../responses/auth';

export const httpPOSTLogin = (data: LoginDTO) => axios.post<ILoginResponse>('/auth/login', data);

export const httpGETMe = () => axios.get<IUsuarioResponse>('/auth/me');

export const httpPATCHPassword = (data: CambiarPasswordDTO) => axios.patch('/auth/password', data);

export const httpGETUsuarios = () => axios.get<IUsuarioResponse[]>('/usuarios');

export const httpPATCHUsuario = (id: number, data: UpdateUsuarioDTO) =>
  axios.patch<IUsuarioResponse>(`/usuarios/${id}`, data);

export const httpGETRoles = () => axios.get<IRolResponse[]>('/roles');

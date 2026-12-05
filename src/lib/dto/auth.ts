export interface LoginDTO {
  usuario: string;
  password: string;
}

export interface CambiarPasswordDTO {
  passwordActual: string;
  passwordNueva: string;
}

export interface UpdateUsuarioDTO {
  idRol?: number;
  password?: string;
}

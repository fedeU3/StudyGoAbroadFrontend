export type Rol = 'LECTOR' | 'EDITOR';

export interface ILoginResponse {
  token: string;
}

/** GET /auth/me y elementos de GET /usuarios */
export interface IUsuarioResponse {
  idUsuario: number;
  usuario: string;
  rol: Rol;
}

export interface IRolResponse {
  idRol: number;
  rol: Rol;
}

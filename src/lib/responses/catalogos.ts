export interface IPaisResponse {
  idPais: number;
  pais: string;
}

export interface IProvinciaResponse {
  idProvincia: number;
  provincia: string;
}

/** El backend también devuelve idProvincia (PK compuesta de Ciudades) */
export interface ICiudadResponse {
  idCiudad: number;
  ciudad: string;
  idProvincia?: number;
}

export interface IAeropuertoResponse {
  idAeropuerto: number;
  aeropuerto: string;
  /** 3 letras en mayúsculas, único */
  codigoIATA: string;
}

export interface ITipoProgramaResponse {
  idTipoPrograma: number;
  tipoPrograma: string;
}

export interface IMedioDePagoResponse {
  idMedioDePago: number;
  medioDePago: string;
  estado?: 'A' | 'B';
}

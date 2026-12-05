import { Estado } from './comunes';
import { ICiudadResponse, IPaisResponse, IProvinciaResponse } from './catalogos';

export interface IInstitucionResponse {
  idInstitucion: number;
  idCiudad: number;
  idProvincia: number;
  idPais: number;
  institucion: string;
  estado: Estado;
}

export interface IInstitucionDetalleResponse extends IInstitucionResponse {
  pais?: IPaisResponse;
  provincia?: IProvinciaResponse;
  ciudad?: ICiudadResponse;
}

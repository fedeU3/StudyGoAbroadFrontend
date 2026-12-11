import { Estado } from './comunes';
import { ICiudadResponse, IPaisResponse, IProvinciaResponse } from './catalogos';

export interface IInstitucionResponse {
  idInstitucion: number;
  idCiudad: number;
  idProvincia: number;
  idPais: number;
  institucion: string;
  /** Datos de contacto: opcionales, null si no se cargaron */
  personaContacto: string | null;
  direccion: string | null;
  email: string | null;
  telefono: string | null;
  /** XX-XXXXXXXX-X, opcional */
  cuit: string | null;
  estado: Estado;
}

export interface IInstitucionDetalleResponse extends IInstitucionResponse {
  pais?: IPaisResponse;
  provincia?: IProvinciaResponse;
  ciudad?: ICiudadResponse;
}

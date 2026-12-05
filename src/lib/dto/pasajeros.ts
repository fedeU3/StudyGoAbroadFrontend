import { Estado } from '../responses/comunes';
import { TipoAutorizacion, TipoContacto } from '../responses/pasajeros';

export interface CreatePasajeroDTO {
  idFactura: string;
  nombres: string;
  apellido: string;
  dni: string;
  fechaNacimiento: string;
  nacionalidad: string;
  domicilio: string;
  email: string;
  idProvincia: number;
  idCiudad: number;
  idInstitucion: number;
  alergia?: string;
  dieta?: string;
  linkETA?: string;
  etaHecha?: boolean;
  linkAutorizacion?: string;
  tipoAutorizacion?: TipoAutorizacion;
  autorizacionHecha?: boolean;
  asistenciaViajero?: string;
  asistenciaHecha?: boolean;
}

/** En la edición, null borra los campos opcionales */
export type UpdatePasajeroDTO = {
  [K in keyof CreatePasajeroDTO]?: CreatePasajeroDTO[K] | null;
} & { estado?: Estado };

export interface ContactoPasajeroDTO {
  tipo: TipoContacto;
  nombres: string;
  apellido: string;
  celular: string;
  email?: string;
  domicilio?: string;
  ocupacionLaboral?: string;
}

export type UpdateContactoPasajeroDTO = Partial<ContactoPasajeroDTO> & { estado?: Estado };

export interface PasaporteDTO {
  numeroPasaporte: string;
  idPaisEmisor: number;
  fechaEmision: string;
  fechaVencimiento: string;
}

export interface PasajerosQuery {
  search?: string;
  idInstitucion?: number;
  idProvincia?: number;
  alertaMorosidad?: string;
  mesVencimiento?: string;
  soloPendientes?: boolean;
  estadoInfo?: string;
  soloIncompletos?: boolean;
  todos?: boolean;
  incluirBajas?: boolean;
  page?: number;
  limit?: number;
}

import { Estado } from '../responses/comunes';

export interface InstitucionDTO {
  institucion: string;
  idPais: number;
  idProvincia: number;
  idCiudad: number;
  /** null borra el dato */
  personaContacto?: string | null;
  direccion?: string | null;
  email?: string | null;
  telefono?: string | null;
  /** XX-XXXXXXXX-X. null borra el dato */
  cuit?: string | null;
}

export type UpdateInstitucionDTO = Partial<InstitucionDTO> & { estado?: Estado };

export interface InstitucionesQuery {
  search?: string;
  incluirBajas?: boolean;
}

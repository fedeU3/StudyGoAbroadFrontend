import { Estado } from '../responses/comunes';

export interface InstitucionDTO {
  institucion: string;
  idPais: number;
  idProvincia: number;
  idCiudad: number;
}

export type UpdateInstitucionDTO = Partial<InstitucionDTO> & { estado?: Estado };

export interface InstitucionesQuery {
  search?: string;
  incluirBajas?: boolean;
}

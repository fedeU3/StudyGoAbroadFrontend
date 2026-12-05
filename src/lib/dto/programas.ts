import { Estado } from '../responses/comunes';

export interface ProgramaDTO {
  nombrePrograma: string;
  idTipoPrograma: number;
  idPaisDestino: number;
  idPaisExcursion: number;
  duracionPrograma: number;
  montoTotalViaje: string;
  institucionReceptora: string;
}

export type UpdateProgramaDTO = Partial<ProgramaDTO> & { estado?: Estado };

export interface ProgramasQuery {
  idTipoPrograma?: number;
  idPaisDestino?: number;
  incluirBajas?: boolean;
}

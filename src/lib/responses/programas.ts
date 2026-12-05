import { Estado, Monto } from './comunes';
import { IPaisResponse, ITipoProgramaResponse } from './catalogos';

export interface IProgramaResponse {
  idPrograma: number;
  idTipoPrograma: number;
  idPaisExcursion: number;
  idPaisDestino: number;
  nombrePrograma: string;
  duracionPrograma: number;
  montoTotalViaje: Monto;
  institucionReceptora: string;
  estado: Estado;
}

export interface IProgramaDetalleResponse extends IProgramaResponse {
  tipoPrograma?: ITipoProgramaResponse;
  paisDestino?: IPaisResponse;
  paisExcursion?: IPaisResponse;
}

export interface CreateViajeDTO {
  idPrograma: number;
  fechaSalida?: string;
  idVueloInternacionalIda?: number | null;
  idVueloInternacionalVuelta?: number | null;
  idVueloNacionalIda?: number | null;
  idVueloNacionalVuelta?: number | null;
  /** Opcional. Un texto vacío o null queda sin alojamiento */
  alojamientoEntreVuelos?: string | null;
  idsPasajeros?: number[];
}

export interface UpdateViajeDTO {
  fechaSalida?: string;
  idVueloInternacionalIda?: number | null;
  idVueloInternacionalVuelta?: number | null;
  idVueloNacionalIda?: number | null;
  idVueloNacionalVuelta?: number | null;
  /** Sin enviar no cambia; null o "" lo borra */
  alojamientoEntreVuelos?: string | null;
}

export interface ViajesQuery {
  page?: number;
  limit?: number;
  idPrograma?: number;
  desde?: string;
  hasta?: string;
}

export interface CuotaViajeDTO {
  numeroCuota: number;
  monto: string;
  fechaVencimiento: string;
}

export type UpdateCuotaViajeDTO = Partial<CuotaViajeDTO> & { estado?: 'A' | 'B' };

export interface GenerarPlanDTO {
  cantidadCuotas: number;
  montoPrimeraCuota: string;
  fechaPrimerVencimiento: string;
}

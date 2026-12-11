export interface CreatePagoDTO {
  idViaje: number;
  idMedioDePago: number;
  montoAbonado: string;
  fechaPago: string;
}

export type UpdatePagoDTO = Partial<CreatePagoDTO>;

/** Filtros de GET /pagos. Las fechas van como YYYY-MM-DD e incluyen todo ese día. */
export interface PagosQuery {
  page?: number;
  limit?: number;
  /** Nombres, apellido o DNI del pasajero */
  search?: string;
  idInstitucion?: number;
  idViaje?: number;
  idMedioDePago?: number;
  fechaDesde?: string;
  fechaHasta?: string;
}

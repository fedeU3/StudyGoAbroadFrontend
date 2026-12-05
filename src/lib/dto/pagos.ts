export interface CreatePagoDTO {
  idViaje: number;
  idMedioDePago: number;
  montoAbonado: string;
  fechaPago: string;
}

export type UpdatePagoDTO = Partial<CreatePagoDTO>;

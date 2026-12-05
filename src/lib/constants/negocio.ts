// Constantes de negocio que se muestran en la interfaz

/** El Figma muestra todos los montos en dólares estadounidenses */
export const SIMBOLO_MONEDA = 'US$';
export const NOMBRE_MONEDA = 'dólares estadounidenses';

/** Datos de la empresa para los comprobantes impresos (completar con los reales) */
export const EMPRESA = {
  nombre: 'Study & Go Abroad',
  razonSocialCuit: '[Razón social] · CUIT [00-00000000-0]',
  contacto: '[Domicilio] · [Teléfono] · [Email]',
};

/**
 * Medios de pago.
 * El backend todavía no expone GET /medios-de-pago: son los valores del seed de MediosDePago.
 * Cuando exista el endpoint, reemplazar por un hook.
 */
export const MEDIOS_DE_PAGO = [
  { idMedioDePago: 1, medioDePago: 'Efectivo' },
  { idMedioDePago: 2, medioDePago: 'Transferencia' },
  { idMedioDePago: 3, medioDePago: 'Tarjeta de crédito' },
  { idMedioDePago: 4, medioDePago: 'Tarjeta de débito' },
  { idMedioDePago: 5, medioDePago: 'Mercado Pago' },
];

export const TIPOS_CONTACTO = [
  { value: 'MADRE', label: 'Madre' },
  { value: 'PADRE', label: 'Padre' },
  { value: 'TUTOR', label: 'Tutor' },
] as const;

export const TIPOS_AUTORIZACION = [
  { value: 'MIGRACIONES', label: 'Migraciones' },
  { value: 'ESCRIBANIA', label: 'Escribanía' },
] as const;

/** Etiquetas en español de los campos que devuelve camposFaltantes */
export const ETIQUETAS_CAMPOS: Record<string, string> = {
  idFactura: 'N° de factura',
  nombres: 'nombres',
  apellido: 'apellido',
  dni: 'DNI',
  fechaNacimiento: 'fecha de nacimiento',
  nacionalidad: 'nacionalidad',
  domicilio: 'domicilio',
  email: 'email',
  idProvincia: 'provincia',
  idCiudad: 'ciudad',
  idInstitucion: 'institución',
  alergia: 'alergias',
  dieta: 'dieta',
  pasaporte: 'pasaporte',
  idPasaporte: 'pasaporte',
  linkETA: 'link de ETA',
  etaHecha: 'ETA',
  linkAutorizacion: 'link de autorización',
  tipoAutorizacion: 'tipo de autorización',
  autorizacionHecha: 'autorización',
  asistenciaViajero: 'asistencia al viajero',
  asistenciaHecha: 'asistencia hecha',
  tipo: 'tipo',
  celular: 'celular',
  ocupacionLaboral: 'ocupación laboral',
};

import dayjs from 'dayjs';
import { IAeropuertoResponse } from '../responses/catalogos';
import { IVueloResponse } from '../responses/vuelos';
import { ICuotaEstadoCuentaResponse } from '../responses/cuotas';
import { formatFecha, formatMonto, listaConY, plural } from './format';

type ViajeConVuelos = {
  fechaSalida: string;
  fechaSalidaTentativa?: boolean;
  idVueloInternacionalIda?: number | null;
  vueloInternacionalIda?: IVueloResponse | null;
  vueloInternacionalVuelta?: IVueloResponse | null;
  programa?: { nombrePrograma: string; duracionPrograma?: number };
};

type Aeropuerto = IAeropuertoResponse | null | undefined;

/** Código IATA que guarda el backend ("EZE") */
export const codigoIATA = (a: Aeropuerto) => a?.codigoIATA || '—';

export const nombreAeropuerto = (a: Aeropuerto) => a?.aeropuerto || '—';

/** Texto para selects: "EZE · Aeropuerto Internacional Ministro Pistarini - Ezeiza Argentina" */
export const etiquetaAeropuerto = (a: IAeropuertoResponse) => `${codigoIATA(a)} · ${a.aeropuerto}`;

export const esTentativa = (v: ViajeConVuelos) =>
  v.fechaSalidaTentativa ?? !(v.idVueloInternacionalIda ?? v.vueloInternacionalIda);

/** Fecha de regreso: la del vuelo internacional de vuelta, si está cargado */
export const fechaRegreso = (v: ViajeConVuelos) => v.vueloInternacionalVuelta?.fecha ?? null;

export const nombreViaje = (v: ViajeConVuelos) =>
  `${v.programa?.nombrePrograma ?? 'Viaje'} · ${formatFecha(v.fechaSalida)}`;

/** "28/01/2027 → 30/06/2027" o "15/03/2027 (tentativa) → a definir" */
export const rangoViaje = (v: ViajeConVuelos) => {
  const regreso = fechaRegreso(v);
  return `${formatFecha(v.fechaSalida)}${esTentativa(v) ? ' (tentativa)' : ''} → ${regreso ? formatFecha(regreso) : 'a definir'}`;
};

export const duracionDias = (v: ViajeConVuelos) => {
  const regreso = fechaRegreso(v);
  if (regreso) return dayjs(regreso).startOf('day').diff(dayjs(v.fechaSalida).startOf('day'), 'day');
  return v.programa?.duracionPrograma ?? null;
};

/** Texto del vuelo para selects: "LA8070 · LATAM · EZE → DUB" */
export const etiquetaVuelo = (v: IVueloResponse) =>
  `${v.numeroVuelo} · ${v.aerolinea} · ${codigoIATA(v.aeropuertoOrigen)} → ${codigoIATA(v.aeropuertoDestino)}`;

/**
 * Reparte un monto sobre las cuotas con saldo, de la más vieja a la más nueva
 * (igual que el backend). Devuelve el texto "Se aplica a".
 */
export const textoAplicacion = (cuotas: ICuotaEstadoCuentaResponse[], monto: number) => {
  let resto = monto;
  const partes: string[] = [];
  for (const c of [...cuotas].sort((a, b) => a.numeroCuota - b.numeroCuota)) {
    const saldo = Number(c.saldo);
    if (saldo <= 0 || resto <= 0) continue;
    const aplicado = Math.min(saldo, resto);
    resto -= aplicado;
    if (Number(c.aplicado) > 0 && aplicado === saldo) partes.push(`Saldo cuota ${c.numeroCuota} (${formatMonto(aplicado)})`);
    else if (aplicado === saldo) partes.push(`Cuota ${c.numeroCuota} completa (${formatMonto(aplicado)})`);
    else partes.push(`${formatMonto(aplicado)} de la cuota ${c.numeroCuota}`);
  }
  if (resto > 0) partes.push(`${formatMonto(resto)} a favor (supera el saldo)`);
  return partes.join(' + ');
};

/** Texto de la alerta de morosidad de la ficha */
export const textoMorosidad = (cuotas: ICuotaEstadoCuentaResponse[], meses: number) => {
  const hoy = dayjs().startOf('day');
  const vencidas = cuotas.filter((c) => Number(c.saldo) > 0 && dayjs(c.fechaVencimiento).isBefore(hoy));
  const parciales = vencidas.filter((c) => Number(c.aplicado) > 0);
  const impagas = vencidas.filter((c) => Number(c.aplicado) === 0);
  const partes: string[] = [];
  parciales.forEach((c) => partes.push(`la cuota ${c.numeroCuota} tiene un saldo de ${formatMonto(c.saldo)}`));
  if (impagas.length === 1) partes.push(`la cuota ${impagas[0].numeroCuota} está vencida`);
  if (impagas.length > 1) partes.push(`las cuotas ${listaConY(impagas.map((c) => c.numeroCuota))} están vencidas`);
  const saldoVencido = vencidas.reduce((s, c) => s + Number(c.saldo), 0);
  return `Debe ${plural(meses, 'mes', 'meses')}: ${listaConY(partes)}. Saldo vencido: ${formatMonto(saldoVencido)}.`;
};

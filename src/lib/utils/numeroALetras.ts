// Convierte un monto a letras para el recibo: 1150 → "Mil ciento cincuenta"
import { GENERO_MONEDA, NOMBRE_MONEDA, NOMBRE_MONEDA_SINGULAR } from '../constants/negocio';

export type Genero = 'masculino' | 'femenino';

const UNIDADES = [
  '', 'uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez',
  'once', 'doce', 'trece', 'catorce', 'quince', 'dieciséis', 'diecisiete', 'dieciocho',
  'diecinueve', 'veinte', 'veintiuno', 'veintidós', 'veintitrés', 'veinticuatro', 'veinticinco',
  'veintiséis', 'veintisiete', 'veintiocho', 'veintinueve',
];
const DECENAS = ['', '', '', 'treinta', 'cuarenta', 'cincuenta', 'sesenta', 'setenta', 'ochenta', 'noventa'];
const CENTENAS = [
  '', 'ciento', 'doscientos', 'trescientos', 'cuatrocientos', 'quinientos', 'seiscientos',
  'setecientos', 'ochocientos', 'novecientos',
];

/** Concordancia con un sustantivo femenino: "uno" → "una", "doscientos" → "doscientas" */
const femenino = (texto: string) => texto.replace(/uno$/, 'una').replace(/ientos\b/g, 'ientas');

/** Delante de "mil" o "millones" en masculino: "veintiuno" → "veintiún", "uno" → "un" */
const apocopar = (texto: string) => texto.replace(/veintiuno$/, 'veintiún').replace(/uno$/, 'un');

const decenas = (n: number): string => {
  if (n < 30) return UNIDADES[n];
  const d = Math.floor(n / 10);
  const u = n % 10;
  return u ? `${DECENAS[d]} y ${UNIDADES[u]}` : DECENAS[d];
};

const centenas = (n: number, genero: Genero): string => {
  if (n === 100) return 'cien';
  const c = Math.floor(n / 100);
  const resto = n % 100;
  const texto = [CENTENAS[c], decenas(resto)].filter(Boolean).join(' ');
  return genero === 'femenino' ? femenino(texto) : texto;
};

const miles = (n: number, genero: Genero): string => {
  const m = Math.floor(n / 1000);
  const resto = n % 1000;
  // En masculino "veintiún mil"; en femenino concuerda: "veintiuna mil libras", "doscientas mil libras"
  const cantidadMiles = genero === 'femenino' ? centenas(m, genero) : apocopar(centenas(m, genero));
  const prefijo = m === 0 ? '' : m === 1 ? 'mil' : `${cantidadMiles} mil`;
  return [prefijo, centenas(resto, genero)].filter(Boolean).join(' ');
};

const millones = (n: number, genero: Genero): string => {
  const m = Math.floor(n / 1_000_000);
  const resto = n % 1_000_000;
  // "millón" es masculino aunque la moneda sea femenina: "doscientos millones de libras"
  const prefijo =
    m === 0 ? '' : m === 1 ? 'un millón' : `${apocopar(miles(m, 'masculino'))} millones`;
  return [prefijo, miles(resto, genero)].filter(Boolean).join(' ');
};

const capitalizar = (texto: string) => texto.charAt(0).toUpperCase() + texto.slice(1);

/** 1150 → "Mil ciento cincuenta"; 1150.5 → "Mil ciento cincuenta con 50/100" */
export const numeroALetras = (valor: number, genero: Genero = 'masculino') => {
  const entero = Math.floor(valor);
  const centavos = Math.round((valor - entero) * 100);
  let texto = entero === 0 ? 'cero' : millones(entero, genero);
  if (centavos) texto += ` con ${centavos.toString().padStart(2, '0')}/100`;
  return capitalizar(texto);
};

/**
 * Monto en letras con el nombre de la moneda, para el recibo:
 * 1150 → "Mil ciento cincuenta libras esterlinas", 1 → "Una libra esterlina",
 * 2000000 → "Dos millones de libras esterlinas"
 */
export const montoEnLetras = (valor: number) => {
  const entero = Math.floor(valor);
  const centavos = Math.round((valor - entero) * 100);
  const singular = entero === 1 && !centavos;
  // Con millones exactos va "de": "un millón de libras"
  const de = entero >= 1_000_000 && entero % 1_000_000 === 0 ? 'de ' : '';
  return `${numeroALetras(valor, GENERO_MONEDA)} ${de}${singular ? NOMBRE_MONEDA_SINGULAR : NOMBRE_MONEDA}`;
};

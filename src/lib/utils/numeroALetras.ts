// Convierte un monto a letras para el recibo: 1150 → "Mil ciento cincuenta"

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

const decenas = (n: number): string => {
  if (n < 30) return UNIDADES[n];
  const d = Math.floor(n / 10);
  const u = n % 10;
  return u ? `${DECENAS[d]} y ${UNIDADES[u]}` : DECENAS[d];
};

const centenas = (n: number): string => {
  if (n === 100) return 'cien';
  const c = Math.floor(n / 100);
  const resto = n % 100;
  return [CENTENAS[c], decenas(resto)].filter(Boolean).join(' ');
};

const miles = (n: number): string => {
  const m = Math.floor(n / 1000);
  const resto = n % 1000;
  const prefijo = m === 0 ? '' : m === 1 ? 'mil' : `${centenas(m).replace(/uno$/, 'un')} mil`;
  return [prefijo, centenas(resto)].filter(Boolean).join(' ');
};

const millones = (n: number): string => {
  const m = Math.floor(n / 1_000_000);
  const resto = n % 1_000_000;
  const prefijo =
    m === 0 ? '' : m === 1 ? 'un millón' : `${miles(m).replace(/uno$/, 'un')} millones`;
  return [prefijo, miles(resto)].filter(Boolean).join(' ');
};

export const numeroALetras = (valor: number) => {
  const entero = Math.floor(valor);
  const centavos = Math.round((valor - entero) * 100);
  let texto = entero === 0 ? 'cero' : millones(entero);
  if (centavos) texto += ` con ${centavos.toString().padStart(2, '0')}/100`;
  return texto.charAt(0).toUpperCase() + texto.slice(1);
};

/** Mismo formato y dígito verificador que valida el backend (XX-XXXXXXXX-X) */
const CUIT_REGEX = /^\d{2}-\d{8}-\d$/;
const PESOS = [5, 4, 3, 2, 7, 6, 5, 4, 3, 2];

/** "30712345671" o "30 71234567 1" → "30-71234567-1". Si no son 11 dígitos, lo deja como está. */
export const formatearCuit = (valor: string) => {
  const limpio = valor.trim();
  const digitos = limpio.replace(/[\s.-]/g, '');
  return /^\d{11}$/.test(digitos) ? `${digitos.slice(0, 2)}-${digitos.slice(2, 10)}-${digitos.slice(10)}` : limpio;
};

/** Dígito verificador de AFIP: 11 - (suma ponderada % 11); 11 → 0 y 10 → 9 */
export const esCuitValido = (valor: string) => {
  const cuit = formatearCuit(valor);
  if (!CUIT_REGEX.test(cuit)) return false;
  const digitos = cuit.replace(/-/g, '');
  const suma = PESOS.reduce((s, peso, i) => s + peso * Number(digitos[i]), 0);
  const resto = 11 - (suma % 11);
  const verificador = resto === 11 ? 0 : resto === 10 ? 9 : resto;
  return verificador === Number(digitos[10]);
};

import { Box, Stack, Typography } from '@mui/material';
import { useParams } from 'react-router';
import { BarraImpresion, ChipImpreso, Hoja, Membrete, ParDato, TablaImpresa, TituloSeccion } from './comunes';
import { useRecibo } from '../../lib/hooks/usePagos';
import { IReciboResponse } from '../../lib/responses/pagos';
import { NOMBRE_MONEDA } from '../../lib/constants/negocio';
import { formatDni, formatFecha, formatMonto } from '../../lib/utils/format';
import { numeroALetras } from '../../lib/utils/numeroALetras';
import { colorTokens } from '../../theme';

const Comprobante = ({ recibo, copia }: { recibo: IReciboResponse; copia: 'ORIGINAL' | 'DUPLICADO' }) => {
  const monto = Number(recibo.montoAbonado);
  const numero = String(recibo.numeroRecibo).padStart(8, '0');
  return (
    <Stack gap={1.5} sx={{ breakInside: 'avoid' }}>
      <Membrete>
        <Typography sx={{ fontSize: '16px !important', fontWeight: 700, letterSpacing: '0.08em' }}>RECIBO</Typography>
        <Typography sx={{ fontWeight: 600, mt: 0.25 }}>N° 0000-{numero}</Typography>
        <Typography sx={{ color: `${colorTokens.text.secondary} !important`, mt: 0.25 }}>Fecha: {formatFecha(recibo.fechaPago)}</Typography>
        <Box sx={{ mt: 0.5 }}>
          {copia === 'ORIGINAL' ? (
            <ChipImpreso fondo={colorTokens.primary.light} color={colorTokens.primary.main}>ORIGINAL</ChipImpreso>
          ) : (
            <ChipImpreso fondo={colorTokens.grey[100]} color={colorTokens.text.strong}>DUPLICADO</ChipImpreso>
          )}
        </Box>
      </Membrete>
      <Box>
        <ParDato label="Recibí de">
          {recibo.pasajero.nombres} {recibo.pasajero.apellido} · DNI {formatDni(recibo.pasajero.dni)}
          {recibo.pasajero.institucion ? ` · ${recibo.pasajero.institucion.institucion}` : ''}
        </ParDato>
        <ParDato label="Concepto">
          {recibo.viaje ? `Viaje ${recibo.viaje.programa.nombrePrograma} · salida ${formatFecha(recibo.viaje.fechaSalida)}` : 'Pago a cuenta'}
        </ParDato>
      </Box>
      <Box>
        <TituloSeccion>Cuotas cubiertas</TituloSeccion>
        <TablaImpresa
          columnas={['Cuota', 'Detalle', 'Importe']}
          alinear={['left', 'left', 'right']}
          filas={[
            ...recibo.cuotasCubiertas.map((c) => {
              const aplicado = Number(c.aplicado);
              const completo = Number(c.saldoCuota) <= 0;
              const detalle = completo
                ? aplicado < Number(c.monto)
                  ? `Saldo de la cuota (vencida el ${formatFecha(c.fechaVencimiento)})`
                  : `Cuota completa (vence el ${formatFecha(c.fechaVencimiento)})`
                : `Pago parcial: ${formatMonto(aplicado)} de ${formatMonto(c.monto)}`;
              return [`Cuota ${c.numeroCuota}`, detalle, formatMonto(aplicado, true)];
            }),
            [<b key="t">Total recibido</b>, '', <b key="m">{formatMonto(monto, true)}</b>],
          ]}
        />
      </Box>
      <Box>
        <ParDato label="La suma de">
          {numeroALetras(monto)} {NOMBRE_MONEDA} ({formatMonto(monto, true)})
        </ParDato>
        <ParDato label="Medio de pago">{recibo.medioDePago.medioDePago}</ParDato>
      </Box>
      {recibo.estadoCuenta && (
        <Stack direction="row" gap={3} sx={{ bgcolor: colorTokens.grey[50], p: 1, borderRadius: '6px', WebkitPrintColorAdjust: 'exact', printColorAdjust: 'exact' }}>
          <span>Total del programa: <b>{formatMonto(recibo.estadoCuenta.totalPlan, true)}</b></span>
          <span>Abonado a la fecha: <b>{formatMonto(recibo.estadoCuenta.totalAbonado, true)}</b></span>
          <span>Saldo pendiente: <b>{formatMonto(recibo.estadoCuenta.saldo, true)}</b></span>
        </Stack>
      )}
      <Stack direction="row" justifyContent="space-between" alignItems="flex-end" sx={{ mt: 3 }}>
        <Typography sx={{ color: `${colorTokens.text.muted} !important` }}>Comprobante no válido como factura</Typography>
        <Box sx={{ width: 200, borderTop: `1px solid ${colorTokens.text.secondary}`, textAlign: 'center', pt: 0.5, color: colorTokens.text.secondary }}>
          Firma y aclaración
        </Box>
      </Stack>
    </Stack>
  );
};

/** P18: recibo con original y duplicado */
const ImprimirRecibo = () => {
  const { id } = useParams();
  const { recibo } = useRecibo(Number(id));
  return (
    <>
      <BarraImpresion lista={!!recibo} titulo={`Recibo ${recibo?.numeroRecibo ?? ''}`} />
      {recibo && (
        <Hoja>
          <Comprobante recibo={recibo} copia="ORIGINAL" />
          <Stack direction="row" alignItems="center" gap={1} sx={{ color: colorTokens.text.muted, my: 1 }}>
            <span>✂ cortar aquí</span>
            <Box sx={{ flex: 1, borderTop: `1px dashed ${colorTokens.grey[300]}` }} />
          </Stack>
          <Comprobante recibo={recibo} copia="DUPLICADO" />
        </Hoja>
      )}
    </>
  );
};

export default ImprimirRecibo;

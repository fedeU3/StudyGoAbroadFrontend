import { useEffect, useMemo } from 'react';
import { Alert, Box, Button, Stack, Typography } from '@mui/material';
import { useForm } from 'react-hook-form';
import dayjs from 'dayjs';
import DialogoBase from '../DialogoBase';
import { CampoFecha, CampoSelect, CampoTexto, requerido } from '../form/Campos';
import { MEDIOS_DE_PAGO, SIMBOLO_MONEDA } from '../../lib/constants/negocio';
import { useEstadoCuenta } from '../../lib/hooks/useViajes';
import { useCorregirPago, useRegistrarPago } from '../../lib/hooks/usePagos';
import { useViewContext } from '../../lib/hooks/contextHooks/useViewContext';
import { IPagoResponse } from '../../lib/responses/pagos';
import { esMontoValido, formatMonto, hoyISO, montoAInput, montoAString } from '../../lib/utils/format';
import { mensajeDeError } from '../../lib/utils/errors';
import { textoAplicacion, nombreViaje } from '../../lib/utils/viajes';
import { rutaImprimirRecibo } from '../../lib/constants/routes';
import { colorTokens } from '../../theme';

type ViajeOpcion = { idViaje: number; fechaSalida: string; programa?: { nombrePrograma: string } };

type Props = {
  open: boolean;
  onClose: () => void;
  pasajero: { idPasajero: number; nombres: string; apellido: string };
  viajes: ViajeOpcion[];
  idViajeInicial?: number;
  /** Si viene, se corrige ese pago (K2) en lugar de registrar uno nuevo (P9) */
  pago?: IPagoResponse | null;
};

type Form = { idViaje: number | string; fechaPago: string; montoAbonado: string; idMedioDePago: number | string };

const Fila = ({ label, children, fuerte, color }: { label: string; children: React.ReactNode; fuerte?: boolean; color?: string }) => (
  <Stack direction="row" justifyContent="space-between" gap={2}>
    <Typography sx={{ fontSize: 13, color: 'text.secondary', fontWeight: fuerte ? 600 : 400 }}>{label}</Typography>
    <Typography sx={{ fontSize: 13, fontWeight: fuerte ? 700 : 600, color, textAlign: 'right' }}>{children}</Typography>
  </Stack>
);

/** P9 Registrar pago / K2 Corregir pago */
const DialogoPago = ({ open, onClose, pasajero, viajes, idViajeInicial, pago }: Props) => {
  const corrigiendo = !!pago;
  const { notification } = useViewContext();
  const registrar = useRegistrarPago();
  const corregir = useCorregirPago();
  const { control, handleSubmit, reset, watch } = useForm<Form>();

  useEffect(() => {
    if (!open) return;
    reset(
      pago
        ? {
            idViaje: pago.idViaje ?? '',
            fechaPago: dayjs(pago.fechaPago).format('YYYY-MM-DD'),
            montoAbonado: montoAInput(pago.montoAbonado),
            idMedioDePago: pago.idMedioDePago,
          }
        : { idViaje: idViajeInicial ?? viajes[0]?.idViaje ?? '', fechaPago: hoyISO(), montoAbonado: '', idMedioDePago: '' },
    );
  }, [open, pago, idViajeInicial, viajes, reset]);

  const idViaje = Number(watch('idViaje')) || undefined;
  const monto = watch('montoAbonado');
  const { estadoCuenta } = useEstadoCuenta(open ? idViaje : undefined, pasajero.idPasajero);
  const montoNum = esMontoValido(monto ?? '') ? Number(montoAString(monto)) : 0;

  const resumen = useMemo(() => {
    if (!estadoCuenta) return null;
    // Al corregir, el pago actual ya está aplicado: se descuenta para simular el nuevo monto
    const previo = corrigiendo && pago?.idViaje === idViaje ? Number(pago?.montoAbonado ?? 0) : 0;
    const abonado = Number(estadoCuenta.totalAbonado) - previo;
    return {
      total: Number(estadoCuenta.totalPlan),
      abonado,
      saldoDespues: Number(estadoCuenta.totalPlan) - abonado - montoNum,
      aplica: corrigiendo ? '' : textoAplicacion(estadoCuenta.cuotas, montoNum),
    };
  }, [estadoCuenta, montoNum, corrigiendo, pago, idViaje]);

  const onSubmit = (f: Form) => {
    const data = {
      idViaje: Number(f.idViaje),
      fechaPago: f.fechaPago,
      montoAbonado: montoAString(f.montoAbonado),
      idMedioDePago: Number(f.idMedioDePago),
    };
    const onError = (e: unknown) => notification.show({ content: mensajeDeError(e), severity: 'error' });
    if (pago) {
      corregir.mutate(
        { idPago: pago.idPago, data },
        {
          onSuccess: () => {
            notification.show({ content: 'Pago corregido correctamente', severity: 'success' });
            onClose();
          },
          onError,
        },
      );
      return;
    }
    registrar.mutate(
      { idPasajero: pasajero.idPasajero, data },
      {
        onSuccess: ({ data: nuevo }) => {
          notification.show({
            content: `Pago de ${formatMonto(data.montoAbonado)} registrado.`,
            severity: 'success',
            action: { label: 'Imprimir recibo', onClick: () => window.open(rutaImprimirRecibo(nuevo.idPago), '_blank') },
          });
          onClose();
        },
        onError,
      },
    );
  };

  const nombre = `${pasajero.nombres} ${pasajero.apellido}`;

  return (
    <DialogoBase
      open={open}
      onClose={onClose}
      width={600}
      title={`${corrigiendo ? 'Corregir pago' : 'Registrar pago'} · ${nombre}`}
      onSubmit={handleSubmit(onSubmit)}
      actions={
        <>
          <Button variant="outlined" onClick={onClose}>Cancelar</Button>
          <Button type="submit" variant="contained" disabled={registrar.isPending || corregir.isPending}>
            {corrigiendo ? 'Guardar cambios' : 'Registrar pago'}
          </Button>
        </>
      }
    >
      {corrigiendo && <Alert severity="info">Los pagos no se borran. Si hubo un error, corregí los datos.</Alert>}
      {viajes.length === 0 ? (
        <Alert severity="warning">El pasajero no está en ningún viaje. Agregalo a un viaje para poder registrar pagos.</Alert>
      ) : (
        <>
          <CampoSelect
            control={control}
            name="idViaje"
            label="Viaje"
            required
            helperText="Se aplica a las cuotas más antiguas primero."
            opciones={viajes.map((v) => ({ value: v.idViaje, label: nombreViaje(v) }))}
            rules={{ required: requerido }}
          />
          <Box sx={{ display: 'grid', gap: 2.5, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' } }}>
            <CampoFecha
              control={control}
              name="fechaPago"
              label="Fecha de pago"
              required
              disableFuture
              helperText="No puede ser una fecha futura."
              rules={{
                required: requerido,
                validate: (v) => !dayjs(String(v)).isAfter(dayjs(), 'day') || 'No puede ser una fecha futura.',
              }}
            />
            <CampoTexto
              control={control}
              name="montoAbonado"
              label={`Monto abonado (${SIMBOLO_MONEDA})`}
              required
              placeholder="0,00"
              slotProps={{ inputLabel: { shrink: true }, htmlInput: { inputMode: 'decimal' } }}
              rules={{ required: requerido, validate: (v) => esMontoValido(String(v)) || 'Ingresá un monto mayor a cero.' }}
            />
          </Box>
          <CampoSelect
            control={control}
            name="idMedioDePago"
            label="Medio de pago"
            required
            helperText="Efectivo, transferencia, tarjeta o Mercado Pago."
            opciones={MEDIOS_DE_PAGO.map((m) => ({ value: m.idMedioDePago, label: m.medioDePago }))}
            rules={{ required: requerido }}
          />
          {resumen && (
            <Stack gap={1} sx={{ bgcolor: colorTokens.grey[50], border: '1px solid', borderColor: 'divider', borderRadius: '8px', p: 2 }}>
              {!corrigiendo && <Fila label="Se aplica a">{montoNum > 0 ? resumen.aplica || '—' : '—'}</Fila>}
              <Fila label="Total del programa">{formatMonto(resumen.total)}</Fila>
              <Fila label="Abonado hasta hoy" color={colorTokens.success.main}>{formatMonto(resumen.abonado)}</Fila>
              <Fila label="Saldo después de este pago (calculado)" fuerte color={colorTokens.warning.dark}>
                {formatMonto(Math.max(0, resumen.saldoDespues))}
              </Fila>
            </Stack>
          )}
        </>
      )}
    </DialogoBase>
  );
};

export default DialogoPago;

import { useEffect, useState } from 'react';
import { Box, Button, Chip, IconButton, Stack, TextField, Typography } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import CloseIcon from '@mui/icons-material/Close';
import { DatePicker } from '@mui/x-date-pickers';
import dayjs from 'dayjs';
import DialogoBase from '../../../components/DialogoBase';
import { useCrearCuota, useEditarCuota } from '../../../lib/hooks/useViajes';
import { useViewContext } from '../../../lib/hooks/contextHooks/useViewContext';
import { ICuotaViajeResponse } from '../../../lib/responses/cuotas';
import { esMontoValido, formatMonto, montoAInput, montoAString } from '../../../lib/utils/format';
import { mensajeDeError } from '../../../lib/utils/errors';
import { SIMBOLO_MONEDA } from '../../../lib/constants/negocio';
import { colorTokens } from '../../../theme';

type Fila = { idCuota?: number; fechaVencimiento: string; monto: string };

type Props = {
  open: boolean;
  onClose: () => void;
  idViaje: number;
  titulo: string;
  montoTotal: number;
  cuotas: ICuotaViajeResponse[];
};

/** Mismo día de cada mes; si el mes no tiene ese día, el último (igual que el backend) */
const sumarMeses = (fecha: string, meses: number) => {
  const base = dayjs(fecha);
  const destino = base.add(meses, 'month');
  return destino.date(Math.min(base.date(), destino.daysInMonth())).format('YYYY-MM-DD');
};

const generarFilas = (total: number, primera: number, restantes: number, primerVto: string): Fila[] => {
  const filas: Fila[] = [{ fechaVencimiento: primerVto, monto: montoAInput(primera) }];
  if (restantes <= 0) return filas;
  const resto = Math.round((total - primera) * 100);
  const cada = Math.floor(resto / restantes);
  for (let i = 1; i <= restantes; i++) {
    const centavos = i === restantes ? resto - cada * (restantes - 1) : cada;
    filas.push({ fechaVencimiento: sumarMeses(primerVto, i), monto: montoAInput(centavos / 100) });
  }
  return filas;
};

/** V11 */
const DialogoPlanCuotas = ({ open, onClose, idViaje, titulo, montoTotal, cuotas }: Props) => {
  const { notification } = useViewContext();
  const crear = useCrearCuota();
  const editar = useEditarCuota();
  const [filas, setFilas] = useState<Fila[]>([]);
  const [gen, setGen] = useState({ primera: '', restantes: '', vto: '' });
  const [guardando, setGuardando] = useState(false);
  const [intentado, setIntentado] = useState(false);

  useEffect(() => {
    if (!open) return;
    setIntentado(false);
    setFilas(cuotas.map((c) => ({ idCuota: c.idCuota, fechaVencimiento: c.fechaVencimiento, monto: montoAInput(c.monto) })));
    setGen({ primera: '', restantes: '', vto: '' });
  }, [open, cuotas]);

  const primeraNum = esMontoValido(gen.primera) ? Number(montoAString(gen.primera)) : 0;
  const restantesNum = Math.max(0, Math.floor(Number(gen.restantes) || 0));
  const cadaUna = restantesNum > 0 ? (montoTotal - primeraNum) / restantesNum : 0;
  const puedeGenerar = primeraNum > 0 && primeraNum <= montoTotal && !!gen.vto && dayjs(gen.vto).isValid();
  const suma = filas.reduce((s, f) => s + (esMontoValido(f.monto) ? Number(montoAString(f.monto)) : 0), 0);
  const coincide = Math.abs(suma - montoTotal) < 0.005;

  const cambiar = (i: number, campo: keyof Fila, valor: string) =>
    setFilas((fs) => fs.map((f, j) => (j === i ? { ...f, [campo]: valor } : f)));

  const filaInvalida = (f: Fila) => !esMontoValido(f.monto) || !f.fechaVencimiento || !dayjs(f.fechaVencimiento).isValid();

  const guardar = async () => {
    setIntentado(true);
    if (filas.some(filaInvalida)) return;
    setGuardando(true);
    try {
      // Las filas se numeran en orden. Las existentes se editan, las nuevas se crean y las que sobran se dan de baja.
      for (let i = 0; i < filas.length; i++) {
        const f = filas[i];
        const data = { numeroCuota: i + 1, monto: montoAString(f.monto), fechaVencimiento: f.fechaVencimiento };
        const existente = cuotas[i];
        if (existente) {
          if (
            existente.numeroCuota !== data.numeroCuota ||
            Number(existente.monto) !== Number(data.monto) ||
            existente.fechaVencimiento !== data.fechaVencimiento
          )
            await editar.mutateAsync({ id: idViaje, idCuota: existente.idCuota, data });
        } else await crear.mutateAsync({ id: idViaje, data });
      }
      for (const c of cuotas.slice(filas.length)) {
        await editar.mutateAsync({ id: idViaje, idCuota: c.idCuota, data: { estado: 'B' } });
      }
      notification.show({ content: 'Plan de cuotas guardado', severity: 'success' });
      onClose();
    } catch (e) {
      notification.show({ content: mensajeDeError(e), severity: 'error' });
    } finally {
      setGuardando(false);
    }
  };

  return (
    <DialogoBase
      open={open}
      onClose={onClose}
      width={720}
      title={`Plan de cuotas · ${titulo}`}
      actions={
        <>
          <Button variant="outlined" onClick={onClose}>Cancelar</Button>
          <Button variant="contained" onClick={guardar} disabled={guardando || filas.length === 0}>Guardar plan</Button>
        </>
      }
    >
      <Box sx={{ bgcolor: colorTokens.grey[50], border: '1px solid', borderColor: 'divider', borderRadius: '10px', p: 2.5, display: 'flex', flexDirection: 'column', gap: 2 }}>
        <Box>
          <Typography sx={{ fontSize: 14, fontWeight: 600 }}>Generar automáticamente</Typography>
          <Typography sx={{ fontSize: 12, color: 'text.secondary', mt: 0.5 }}>
            La cuota 1 lleva su monto y el resto del total ({formatMonto(montoTotal)}) se reparte en partes iguales, con vencimiento mensual.
          </Typography>
        </Box>
        <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', sm: 'repeat(4, 1fr)' } }}>
          <TextField label={`Monto cuota 1 (${SIMBOLO_MONEDA})`} value={gen.primera} onChange={(e) => setGen((g) => ({ ...g, primera: e.target.value }))} slotProps={{ inputLabel: { shrink: true }, htmlInput: { inputMode: 'decimal' } }} />
          <TextField label="Cuotas restantes" type="number" value={gen.restantes} onChange={(e) => setGen((g) => ({ ...g, restantes: e.target.value }))} slotProps={{ inputLabel: { shrink: true }, htmlInput: { min: 0, max: 59 } }} />
          <TextField label={`Monto de cada una (${SIMBOLO_MONEDA})`} value={restantesNum > 0 && primeraNum ? montoAInput(cadaUna) : ''} disabled slotProps={{ inputLabel: { shrink: true } }} />
          <DatePicker label="Primer vencimiento" format="DD/MM/YYYY" value={gen.vto ? dayjs(gen.vto) : null}
            onChange={(d) => setGen((g) => ({ ...g, vto: d && d.isValid() ? d.format('YYYY-MM-DD') : '' }))}
            slotProps={{ textField: { fullWidth: true, InputLabelProps: { shrink: true } } }} />
        </Box>
        <Box>
          <Button variant="outlined" disabled={!puedeGenerar} onClick={() => setFilas((fs) => {
            const nuevas = generarFilas(montoTotal, primeraNum, restantesNum, gen.vto);
            // Conserva los ids de las cuotas existentes, en orden
            return nuevas.map((n, i) => ({ ...n, idCuota: fs[i]?.idCuota }));
          })}>
            Generar cuotas
          </Button>
        </Box>
      </Box>

      <Typography sx={{ fontSize: 14, fontWeight: 600 }}>Cuotas (vencimiento mensual)</Typography>
      <Stack gap={1.5}>
        {filas.map((f, i) => (
          <Stack key={i} direction="row" alignItems="flex-start" gap={1.5}>
            <Typography sx={{ fontSize: 14, fontWeight: 600, width: 72, pt: 1.75, flexShrink: 0 }}>Cuota {i + 1}</Typography>
            <Box flex={1}>
              <DatePicker label="Vencimiento *" format="DD/MM/YYYY" value={f.fechaVencimiento ? dayjs(f.fechaVencimiento) : null}
                onChange={(d) => cambiar(i, 'fechaVencimiento', d && d.isValid() ? d.format('YYYY-MM-DD') : '')}
                slotProps={{ textField: { fullWidth: true, InputLabelProps: { shrink: true }, error: intentado && !f.fechaVencimiento } }} />
            </Box>
            <Box flex={1}>
              <TextField label={`Monto (${SIMBOLO_MONEDA})`} required value={f.monto} onChange={(e) => cambiar(i, 'monto', e.target.value)}
                error={intentado && !esMontoValido(f.monto)} slotProps={{ inputLabel: { shrink: true }, htmlInput: { inputMode: 'decimal' } }} />
            </Box>
            <IconButton sx={{ mt: 0.75 }} onClick={() => setFilas((fs) => fs.filter((_, j) => j !== i))} aria-label="Quitar cuota">
              <CloseIcon fontSize="small" />
            </IconButton>
          </Stack>
        ))}
        <Box>
          <Button startIcon={<AddIcon />} sx={{ color: 'primary.main' }} onClick={() =>
            setFilas((fs) => [...fs, { fechaVencimiento: fs.length ? sumarMeses(fs[fs.length - 1].fechaVencimiento, 1) : '', monto: '' }])}>
            Agregar cuota
          </Button>
        </Box>
      </Stack>

      <Stack direction="row" alignItems="center" gap={1.5} flexWrap="wrap" sx={{ borderTop: '1px solid', borderColor: 'divider', pt: 2 }}>
        <Typography sx={{ fontSize: 13, color: 'text.secondary' }}>
          Suma de las cuotas: <b>{formatMonto(suma)}</b> · Monto total del programa: <b>{formatMonto(montoTotal)}</b>
        </Typography>
        {coincide ? <Chip color="success" label="Coincide" /> : <Chip color="warning" label="No coincide" />}
      </Stack>
    </DialogoBase>
  );
};

export default DialogoPlanCuotas;

import { useEffect } from 'react';
import { Box, Button, Checkbox, FormControl, FormControlLabel, FormLabel, Radio, RadioGroup, Typography } from '@mui/material';
import { TimePicker } from '@mui/x-date-pickers';
import { Controller, useForm } from 'react-hook-form';
import dayjs from 'dayjs';
import DialogoBase from '../../components/DialogoBase';
import { CampoAutocomplete, CampoFecha, CampoTexto, requerido } from '../../components/form/Campos';
import { useAeropuertos } from '../../lib/hooks/useCatalogos';
import { useCrearVuelo, useEditarVuelo } from '../../lib/hooks/useVuelos';
import { useViewContext } from '../../lib/hooks/contextHooks/useViewContext';
import { IVueloResponse } from '../../lib/responses/vuelos';
import { mensajeDeError } from '../../lib/utils/errors';
import { etiquetaAeropuerto } from '../../lib/utils/viajes';

type Form = {
  numeroVuelo: string;
  tipoVuelo: 'I' | 'N';
  aerolinea: string;
  idAeropuertoOrigen: number | string;
  idAeropuertoDestino: number | string;
  fecha: string;
  hora: string;
  mismaReserva: boolean;
};

const vacio: Form = {
  numeroVuelo: '',
  tipoVuelo: 'I',
  aerolinea: '',
  idAeropuertoOrigen: '',
  idAeropuertoDestino: '',
  fecha: '',
  hora: '',
  mismaReserva: false,
};

type Props = { open: boolean; onClose: () => void; vuelo?: IVueloResponse | null };

/** F2 Nuevo vuelo (y edición) */
const DialogoVuelo = ({ open, onClose, vuelo }: Props) => {
  const { notification } = useViewContext();
  const { aeropuertos } = useAeropuertos();
  const crear = useCrearVuelo();
  const editar = useEditarVuelo();
  const { control, handleSubmit, reset, getValues } = useForm<Form>({ defaultValues: vacio });

  useEffect(() => {
    if (!open) return;
    reset(
      vuelo
        ? {
            numeroVuelo: vuelo.numeroVuelo,
            tipoVuelo: vuelo.tipoVuelo,
            aerolinea: vuelo.aerolinea,
            idAeropuertoOrigen: vuelo.idAeropuertoOrigen,
            idAeropuertoDestino: vuelo.idAeropuertoDestino,
            fecha: dayjs(vuelo.fecha).format('YYYY-MM-DD'),
            hora: dayjs(vuelo.fecha).format('HH:mm'),
            mismaReserva: vuelo.mismaReserva,
          }
        : vacio,
    );
  }, [open, vuelo, reset]);

  const onSubmit = (f: Form) => {
    const data = {
      numeroVuelo: f.numeroVuelo.trim().toUpperCase(),
      tipoVuelo: f.tipoVuelo,
      aerolinea: f.aerolinea.trim(),
      idAeropuertoOrigen: Number(f.idAeropuertoOrigen),
      idAeropuertoDestino: Number(f.idAeropuertoDestino),
      fecha: `${f.fecha}T${f.hora}:00`,
      mismaReserva: f.mismaReserva,
    };
    const opciones = {
      onSuccess: () => {
        notification.show({ content: 'Vuelo guardado correctamente', severity: 'success' as const });
        onClose();
      },
      onError: (e: unknown) => notification.show({ content: mensajeDeError(e), severity: 'error' }),
    };
    if (vuelo) editar.mutate({ id: vuelo.idVuelo, data }, opciones);
    else crear.mutate(data, opciones);
  };

  const opciones = aeropuertos.map((a) => ({ value: a.idAeropuerto, label: etiquetaAeropuerto(a) }));

  return (
    <DialogoBase
      open={open}
      onClose={onClose}
      width={640}
      title={vuelo ? `Editar vuelo · ${vuelo.numeroVuelo}` : 'Nuevo vuelo'}
      onSubmit={handleSubmit(onSubmit)}
      actions={
        <>
          <Button variant="outlined" onClick={onClose}>Cancelar</Button>
          <Button type="submit" variant="contained" disabled={crear.isPending || editar.isPending}>Guardar vuelo</Button>
        </>
      }
    >
      <Box sx={{ display: 'grid', gap: 2.5, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, alignItems: 'start' }}>
        <CampoTexto
          control={control}
          name="numeroVuelo"
          label="Número de vuelo"
          required
          placeholder="Ej.: AR1132"
          helperText="De 3 a 9 letras o números, sin espacios."
          slotProps={{ inputLabel: { shrink: true }, htmlInput: { style: { textTransform: 'uppercase' }, maxLength: 9 } }}
          rules={{ required: requerido, pattern: { value: /^[A-Za-z0-9]{3,9}$/, message: 'De 3 a 9 letras o números, sin espacios.' } }}
        />
        <Controller
          control={control}
          name="tipoVuelo"
          render={({ field }) => (
            <FormControl>
              <FormLabel sx={{ fontSize: 12, fontWeight: 500, color: 'text.secondary' }}>Tipo de vuelo *</FormLabel>
              <RadioGroup row {...field}>
                <FormControlLabel value="I" control={<Radio />} label="Internacional" />
                <FormControlLabel value="N" control={<Radio />} label="Nacional" />
              </RadioGroup>
            </FormControl>
          )}
        />
      </Box>
      <CampoTexto control={control} name="aerolinea" label="Aerolínea" required placeholder="Ej.: LATAM" helperText="Hasta 100 caracteres."
        rules={{ required: requerido, maxLength: { value: 100, message: 'Hasta 100 caracteres.' } }} />
      <Box sx={{ display: 'grid', gap: 2.5, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' } }}>
        <CampoAutocomplete control={control} name="idAeropuertoOrigen" label="Aeropuerto de origen" required placeholder="Elegí el aeropuerto" opciones={opciones} rules={{ required: requerido }} />
        <CampoAutocomplete
          control={control}
          name="idAeropuertoDestino"
          label="Aeropuerto de destino"
          required
          placeholder="Elegí el aeropuerto"
          helperText="Tiene que ser distinto del origen."
          opciones={opciones}
          rules={{
            required: requerido,
            validate: (v) => String(v) !== String(getValues('idAeropuertoOrigen')) || 'Tiene que ser distinto del origen.',
          }}
        />
        <CampoFecha control={control} name="fecha" label="Fecha" required rules={{ required: requerido }} />
        <Controller
          control={control}
          name="hora"
          rules={{ required: requerido }}
          render={({ field, fieldState }) => (
            <TimePicker
              label="Hora"
              ampm={false}
              value={field.value ? dayjs(`2000-01-01T${field.value}`) : null}
              onChange={(d) => field.onChange(d && d.isValid() ? d.format('HH:mm') : '')}
              slotProps={{ textField: { required: true, fullWidth: true, InputLabelProps: { shrink: true }, error: !!fieldState.error, helperText: fieldState.error?.message } }}
            />
          )}
        />
      </Box>
      <Box>
        <Controller
          control={control}
          name="mismaReserva"
          render={({ field }) => (
            <FormControlLabel control={<Checkbox checked={field.value} onChange={(e) => field.onChange(e.target.checked)} />} label="Tramos nacional e internacional en la misma reserva" />
          )}
        />
        <Typography sx={{ fontSize: 12, color: 'text.secondary', ml: 4 }}>
          Marcalo si el vuelo nacional y el internacional se compraron juntos, en una sola reserva.
        </Typography>
      </Box>
      <Typography sx={{ fontSize: 13, color: 'text.secondary' }}>¿No está el aeropuerto? Agregalo en Administración → Aeropuertos.</Typography>
    </DialogoBase>
  );
};

export default DialogoVuelo;

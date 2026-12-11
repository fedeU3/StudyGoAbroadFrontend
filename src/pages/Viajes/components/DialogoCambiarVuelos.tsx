import { useEffect, useState } from 'react';
import { Alert, Button, TextField, Typography } from '@mui/material';
import dayjs from 'dayjs';
import DialogoBase from '../../../components/DialogoBase';
import SelectorVuelo, { validarTramos } from '../../../components/SelectorVuelo';
import { TRAMOS } from '../../../components/Vuelos';
import { useVuelos } from '../../../lib/hooks/useVuelos';
import { useEditarViaje } from '../../../lib/hooks/useViajes';
import { useViewContext } from '../../../lib/hooks/contextHooks/useViewContext';
import { IViajeDetalleResponse } from '../../../lib/responses/viajes';
import { IVueloResponse } from '../../../lib/responses/vuelos';
import { mensajeDeError } from '../../../lib/utils/errors';
import { nombreViaje } from '../../../lib/utils/viajes';
import { plural } from '../../../lib/utils/format';

type Props = { open: boolean; onClose: () => void; viaje: IViajeDetalleResponse };
type Vuelos = Record<(typeof TRAMOS)[number]['key'], IVueloResponse | null>;

const ETIQUETAS: Record<string, string> = {
  vueloInternacionalIda: 'Internacional ida',
  vueloInternacionalVuelta: 'Internacional vuelta',
  vueloNacionalIda: 'Nacional ida (opcional)',
  vueloNacionalVuelta: 'Nacional vuelta (opcional)',
};

/** V7 */
const DialogoCambiarVuelos = ({ open, onClose, viaje }: Props) => {
  const { notification } = useViewContext();
  const editar = useEditarViaje();
  const { vuelos: lista } = useVuelos({ desde: dayjs().subtract(1, 'year').format('YYYY-MM-DD'), limit: 100 });
  const [vuelos, setVuelos] = useState<Vuelos>({
    vueloInternacionalIda: null,
    vueloInternacionalVuelta: null,
    vueloNacionalIda: null,
    vueloNacionalVuelta: null,
  });
  const [alojamiento, setAlojamiento] = useState('');
  const [intentado, setIntentado] = useState(false);

  useEffect(() => {
    if (!open) return;
    setIntentado(false);
    setVuelos({
      vueloInternacionalIda: viaje.vueloInternacionalIda ?? null,
      vueloInternacionalVuelta: viaje.vueloInternacionalVuelta ?? null,
      vueloNacionalIda: viaje.vueloNacionalIda ?? null,
      vueloNacionalVuelta: viaje.vueloNacionalVuelta ?? null,
    });
    setAlojamiento(viaje.alojamientoEntreVuelos ?? '');
  }, [open, viaje]);

  const errores = validarTramos(vuelos);

  const guardar = () => {
    setIntentado(true);
    if (Object.keys(errores).length) return;
    editar.mutate(
      {
        id: viaje.idViaje,
        data: {
          idVueloInternacionalIda: vuelos.vueloInternacionalIda?.idVuelo ?? null,
          idVueloInternacionalVuelta: vuelos.vueloInternacionalVuelta?.idVuelo ?? null,
          idVueloNacionalIda: vuelos.vueloNacionalIda?.idVuelo ?? null,
          idVueloNacionalVuelta: vuelos.vueloNacionalVuelta?.idVuelo ?? null,
          alojamientoEntreVuelos: alojamiento.trim() || null,
        },
      },
      {
        onSuccess: ({ data }) => {
          notification.show({
            content: data.advertencias?.length ? `Vuelos guardados. Atención: ${data.advertencias.join(' ')}` : 'Vuelos del viaje actualizados',
            severity: data.advertencias?.length ? 'warning' : 'success',
            duration: data.advertencias?.length ? 10000 : undefined,
          });
          onClose();
        },
        onError: (e) => notification.show({ content: mensajeDeError(e), severity: 'error' }),
      },
    );
  };

  return (
    <DialogoBase
      open={open}
      onClose={onClose}
      width={600}
      title={`Cambiar vuelos · ${nombreViaje(viaje)}`}
      actions={
        <>
          <Button variant="outlined" onClick={onClose}>Cancelar</Button>
          <Button variant="contained" onClick={guardar} disabled={editar.isPending}>Guardar cambios</Button>
        </>
      }
    >
      <Alert severity="warning">El cambio se aplica a {plural(viaje.pasajeros.length, 'pasajero')} del viaje.</Alert>
      {TRAMOS.map((t) => (
        <SelectorVuelo
          key={t.key}
          label={ETIQUETAS[t.key]}
          tipo={t.tipo}
          vuelos={lista}
          value={vuelos[t.key]}
          onChange={(v) => setVuelos((s) => ({ ...s, [t.key]: v }))}
          error={intentado || vuelos[t.key] ? errores[t.key] : undefined}
        />
      ))}
      <Typography sx={{ fontSize: 12, color: 'text.secondary' }}>
        Cada vuelta tiene que ser posterior a su ida. Al cargar el vuelo internacional de ida, la fecha de salida del viaje pasa a ser la de ese vuelo.
      </Typography>
      <TextField
        label="Alojamiento entre vuelos (opcional)"
        placeholder="Ej. Hotel Ezeiza"
        value={alojamiento}
        onChange={(e) => setAlojamiento(e.target.value)}
        helperText="Dejalo vacío si el grupo no se aloja entre vuelos."
        slotProps={{ inputLabel: { shrink: true }, htmlInput: { maxLength: 150 } }}
      />
    </DialogoBase>
  );
};

export default DialogoCambiarVuelos;

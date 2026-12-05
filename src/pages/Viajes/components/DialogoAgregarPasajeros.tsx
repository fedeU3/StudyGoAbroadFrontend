import { useState } from 'react';
import { Alert, Box, Button, Checkbox, Chip, InputAdornment, Stack, TextField, Typography } from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import DialogoBase from '../../../components/DialogoBase';
import CeldaPersona from '../../../components/CeldaPersona';
import { usePasajeros } from '../../../lib/hooks/usePasajeros';
import { useAgregarPasajerosViaje } from '../../../lib/hooks/useViajes';
import { useDebounce } from '../../../lib/hooks/useDebounce';
import { useViewContext } from '../../../lib/hooks/contextHooks/useViewContext';
import { IViajeDetalleResponse } from '../../../lib/responses/viajes';
import { formatDni, formatFecha, plural } from '../../../lib/utils/format';
import { mensajeDeError } from '../../../lib/utils/errors';
import { colorTokens } from '../../../theme';

type Props = { open: boolean; onClose: () => void; viaje: IViajeDetalleResponse };

/** V8 */
const DialogoAgregarPasajeros = ({ open, onClose, viaje }: Props) => {
  const { notification } = useViewContext();
  const [texto, setTexto] = useState('');
  const [elegidos, setElegidos] = useState<Set<number>>(new Set());
  const search = useDebounce(texto.trim());
  const { pasajeros, isLoading } = usePasajeros({ search: search || undefined, limit: 50 }, open);
  const agregar = useAgregarPasajerosViaje();
  const yaEstan = new Set(viaje.pasajeros.map((p) => p.idPasajero));

  const cerrar = () => {
    setTexto('');
    setElegidos(new Set());
    onClose();
  };

  const alternar = (id: number) =>
    setElegidos((s) => {
      const n = new Set(s);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });

  const confirmar = () =>
    agregar.mutate(
      { id: viaje.idViaje, idsPasajeros: [...elegidos] },
      {
        onSuccess: ({ data }) => {
          notification.show({
            content: data.advertencias?.length
              ? `${plural(elegidos.size, 'pasajero agregado', 'pasajeros agregados')}. Atención: ${data.advertencias.join(' ')}`
              : `${plural(elegidos.size, 'pasajero agregado', 'pasajeros agregados')} al viaje`,
            severity: data.advertencias?.length ? 'warning' : 'success',
            duration: data.advertencias?.length ? 10000 : undefined,
          });
          cerrar();
        },
        onError: (e) => notification.show({ content: mensajeDeError(e), severity: 'error' }),
      },
    );

  const ida = viaje.vueloInternacionalIda?.numeroVuelo;
  const vuelta = viaje.vueloInternacionalVuelta?.numeroVuelo;

  return (
    <DialogoBase
      open={open}
      onClose={cerrar}
      width={600}
      title={`Agregar pasajeros · ${viaje.programa?.nombrePrograma} (${formatFecha(viaje.fechaSalida)})`}
      actions={
        <>
          <Button variant="outlined" onClick={cerrar}>Cancelar</Button>
          <Button variant="contained" onClick={confirmar} disabled={!elegidos.size || agregar.isPending}>
            Agregar {plural(elegidos.size, 'pasajero')}
          </Button>
        </>
      }
    >
      <TextField
        label="Buscar pasajeros"
        placeholder="Apellido, nombres o DNI"
        value={texto}
        onChange={(e) => setTexto(e.target.value)}
        slotProps={{ inputLabel: { shrink: true }, input: { startAdornment: <InputAdornment position="start"><SearchIcon sx={{ fontSize: 20 }} /></InputAdornment> } }}
      />
      <Box sx={{ border: '1px solid', borderColor: 'divider', borderRadius: '10px', maxHeight: 340, overflowY: 'auto' }}>
        {isLoading && <Typography sx={{ p: 2, fontSize: 14, color: 'text.secondary' }}>Cargando…</Typography>}
        {pasajeros.map((p) => {
          const ya = yaEstan.has(p.idPasajero);
          return (
            <Stack key={p.idPasajero} direction="row" alignItems="center" gap={1} onClick={() => !ya && alternar(p.idPasajero)}
              sx={{ px: 1, py: 1, cursor: ya ? 'default' : 'pointer', opacity: ya ? 0.6 : 1, borderBottom: '1px solid', borderColor: colorTokens.page.borderLight,
                bgcolor: elegidos.has(p.idPasajero) ? colorTokens.primary.light : undefined }}>
              <Checkbox checked={ya || elegidos.has(p.idPasajero)} disabled={ya} size="small" />
              <Box flex={1} minWidth={0}>
                <CeldaPersona nombres={p.nombres} apellido={p.apellido} size={32}
                  sub={`DNI ${formatDni(p.dni)}${p.institucion ? ` · ${p.institucion.institucion}` : ''}`} />
              </Box>
              {ya && <Chip label="Ya está en este viaje" />}
            </Stack>
          );
        })}
      </Box>
      <Alert severity="info">
        {ida || vuelta
          ? `Viajan en los vuelos del grupo: ${[ida && `${ida} a la ida`, vuelta && `${vuelta} a la vuelta`].filter(Boolean).join(' y ')}.`
          : 'Viajan en los vuelos del grupo, cuando se carguen.'}
      </Alert>
    </DialogoBase>
  );
};

export default DialogoAgregarPasajeros;

import { useMemo, useState } from 'react';
import { Alert, Box, Button, Chip, InputAdornment, Radio, Stack, TextField, Typography } from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import DialogoBase from '../../../components/DialogoBase';
import { useAgregarPasajerosViaje, useViajes } from '../../../lib/hooks/useViajes';
import { useViewContext } from '../../../lib/hooks/contextHooks/useViewContext';
import { formatFecha, plural } from '../../../lib/utils/format';
import { rangoViaje } from '../../../lib/utils/viajes';
import { mensajeDeError } from '../../../lib/utils/errors';
import { colorTokens } from '../../../theme';

type Props = {
  open: boolean;
  onClose: () => void;
  pasajero: { idPasajero: number; nombres: string; apellido: string };
  idsViajesActuales: number[];
};

/** P11 */
const DialogoAgregarAViaje = ({ open, onClose, pasajero, idsViajesActuales }: Props) => {
  const { notification } = useViewContext();
  const [texto, setTexto] = useState('');
  const [elegido, setElegido] = useState<number | null>(null);
  const { viajes, isLoading } = useViajes({ limit: 100 });
  const agregar = useAgregarPasajerosViaje();

  const filtrados = useMemo(() => {
    const t = texto.trim().toLowerCase();
    return viajes.filter(
      (v) => !t || (v.programa?.nombrePrograma ?? '').toLowerCase().includes(t) || formatFecha(v.fechaSalida).includes(t),
    );
  }, [viajes, texto]);

  const cerrar = () => {
    setTexto('');
    setElegido(null);
    onClose();
  };

  const confirmar = () =>
    elegido &&
    agregar.mutate(
      { id: elegido, idsPasajeros: [pasajero.idPasajero] },
      {
        onSuccess: ({ data }) => {
          notification.show({
            content: data.advertencias?.length
              ? `Agregado al viaje. Atención: ${data.advertencias.join(' ')}`
              : `${pasajero.nombres} ${pasajero.apellido} se agregó al viaje`,
            severity: data.advertencias?.length ? 'warning' : 'success',
            duration: data.advertencias?.length ? 10000 : undefined,
          });
          cerrar();
        },
        onError: (e) => notification.show({ content: mensajeDeError(e), severity: 'error' }),
      },
    );

  return (
    <DialogoBase
      open={open}
      onClose={cerrar}
      width={600}
      title={`Agregar a un viaje · ${pasajero.nombres} ${pasajero.apellido}`}
      actions={
        <>
          <Button variant="outlined" onClick={cerrar}>Cancelar</Button>
          <Button variant="contained" disabled={!elegido || agregar.isPending} onClick={confirmar}>
            Agregar al viaje
          </Button>
        </>
      }
    >
      <TextField
        label="Buscar viaje"
        placeholder="Programa o fecha de salida"
        value={texto}
        onChange={(e) => setTexto(e.target.value)}
        slotProps={{
          inputLabel: { shrink: true },
          input: { startAdornment: <InputAdornment position="start"><SearchIcon sx={{ fontSize: 20 }} /></InputAdornment> },
        }}
      />
      <Stack gap={1} sx={{ maxHeight: 320, overflowY: 'auto' }}>
        {isLoading && <Typography sx={{ fontSize: 14, color: 'text.secondary' }}>Cargando viajes…</Typography>}
        {!isLoading && filtrados.length === 0 && (
          <Typography sx={{ fontSize: 14, color: 'text.secondary' }}>No hay viajes que coincidan.</Typography>
        )}
        {filtrados.map((v) => {
          const ya = idsViajesActuales.includes(v.idViaje);
          const sel = elegido === v.idViaje;
          return (
            <Box
              key={v.idViaje}
              onClick={() => !ya && setElegido(v.idViaje)}
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 1,
                p: '10px 14px 10px 6px',
                borderRadius: '8px',
                border: '1px solid',
                borderColor: sel ? 'primary.main' : 'divider',
                bgcolor: sel ? colorTokens.primary.light : ya ? colorTokens.grey[50] : '#fff',
                cursor: ya ? 'default' : 'pointer',
                opacity: ya ? 0.7 : 1,
              }}
            >
              <Radio checked={sel} disabled={ya} size="small" />
              <Box flex={1} minWidth={0}>
                <Typography sx={{ fontSize: 14, fontWeight: 600 }}>{v.programa?.nombrePrograma}</Typography>
                <Typography sx={{ fontSize: 13, color: 'text.secondary', mt: 0.25 }}>
                  {rangoViaje(v)} · {plural(v.cantidadPasajeros, 'pasajero')}
                </Typography>
              </Box>
              {ya && <Chip label="Ya está en este viaje" />}
            </Box>
          );
        })}
      </Stack>
      <Alert severity="info">Viaja en los vuelos del grupo. Si el viaje todavía no existe, crealo desde Viajes → Nuevo viaje.</Alert>
    </DialogoBase>
  );
};

export default DialogoAgregarAViaje;

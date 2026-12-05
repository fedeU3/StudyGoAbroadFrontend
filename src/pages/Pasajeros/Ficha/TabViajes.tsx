import { Box, Button, Card, Chip, Skeleton, Stack, Typography } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import LuggageOutlinedIcon from '@mui/icons-material/LuggageOutlined';
import { useNavigate } from 'react-router';
import { EstadoVacio } from '../../../components/Estados';
import { LineaVuelo, TRAMOS } from '../../../components/Vuelos';
import { useViajesDetalle } from '../../../lib/hooks/useViajes';
import { IPasajeroDetalleResponse } from '../../../lib/responses/pasajeros';
import { rutaViaje } from '../../../lib/constants/routes';
import { formatFecha, formatMonto, plural } from '../../../lib/utils/format';
import { esTentativa, fechaRegreso } from '../../../lib/utils/viajes';
import { colorTokens } from '../../../theme';

type Props = {
  pasajero: IPasajeroDetalleResponse;
  isEditor: boolean;
  onAgregar: () => void;
  onQuitar: (idViaje: number) => void;
};

/** P7 */
const TabViajes = ({ pasajero, isEditor, onAgregar, onQuitar }: Props) => {
  const navigate = useNavigate();
  const detalles = useViajesDetalle(pasajero.viajes.map((v) => v.idViaje));

  return (
    <Stack gap={2}>
      <Stack direction="row" alignItems="center" justifyContent="space-between">
        <Typography variant="h4" component="h2">Viajes del pasajero</Typography>
        {isEditor && (
          <Button variant="contained" startIcon={<AddIcon />} onClick={onAgregar}>
            Agregar a un viaje
          </Button>
        )}
      </Stack>
      {pasajero.viajes.length === 0 && (
        <Card>
          <EstadoVacio
            icono={<LuggageOutlinedIcon sx={{ fontSize: 28 }} />}
            titulo="Todavía no está en ningún viaje"
            texto="Agregalo a un viaje existente: viaja en los vuelos del grupo."
          />
        </Card>
      )}
      {pasajero.viajes.map((v, i) => {
        const d = detalles[i];
        const tentativa = esTentativa(v);
        const regreso = fechaRegreso(v);
        return (
          <Card key={v.idViaje} sx={{ p: 3, display: 'flex', flexDirection: 'column', gap: 2 }}>
            <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" gap={2}>
              <Box>
                <Stack direction="row" alignItems="center" gap={1}>
                  <Typography sx={{ fontSize: 16, fontWeight: 600 }}>{v.programa?.nombrePrograma}</Typography>
                  {d?.programa?.tipoPrograma && <Chip color="primary" label={d.programa.tipoPrograma.tipoPrograma} />}
                  {tentativa && <Chip color="warning" label="Fecha tentativa" />}
                </Stack>
                <Typography sx={{ fontSize: 13, color: 'text.secondary', mt: 0.75 }}>
                  Salida{tentativa ? ' tentativa' : ''} {formatFecha(v.fechaSalida)} · Regreso {regreso ? formatFecha(regreso) : 'a definir'}
                  {d ? ` · grupo de ${plural(d.pasajeros.length, 'pasajero')}` : ''}
                </Typography>
              </Box>
              <Box sx={{ textAlign: { sm: 'right' } }}>
                <Typography sx={{ fontSize: 12, color: 'text.secondary' }}>Total del programa</Typography>
                <Typography sx={{ fontSize: 18, fontWeight: 700 }}>{formatMonto(v.programa?.montoTotalViaje)}</Typography>
              </Box>
            </Stack>
            <Box sx={{ borderTop: '1px solid', borderColor: 'divider' }}>
              {d
                ? TRAMOS.map((t) => <LineaVuelo key={t.key} vuelo={d[t.key]} tipo={t.tipo} sentido={t.sentido} />)
                : [0, 1].map((k) => <Skeleton key={k} height={40} />)}
            </Box>
            <Stack direction={{ xs: 'column', sm: 'row' }} alignItems={{ sm: 'center' }} justifyContent="space-between" gap={1.5}
              sx={{ borderTop: '1px solid', borderColor: colorTokens.page.borderLight, pt: 2 }}>
              <Typography sx={{ fontSize: 13, color: 'text.secondary' }}>
                Los vuelos son los del grupo. Para cambiarlos, abrí el viaje.
              </Typography>
              <Stack direction="row" gap={1}>
                {isEditor && (
                  <Button color="error" onClick={() => onQuitar(v.idViaje)}>Quitar del viaje</Button>
                )}
                <Button variant="outlined" onClick={() => navigate(rutaViaje(v.idViaje))}>Ver viaje</Button>
              </Stack>
            </Stack>
          </Card>
        );
      })}
    </Stack>
  );
};

export default TabViajes;

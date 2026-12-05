import { Box, Chip, Stack, Typography } from '@mui/material';
import FlightIcon from '@mui/icons-material/Flight';
import { IVueloResponse } from '../lib/responses/vuelos';
import { codigoAeropuerto, nombreAeropuerto } from '../lib/utils/viajes';
import { formatFechaHora } from '../lib/utils/format';
import { colorTokens } from '../theme';

export const TRAMOS = [
  { key: 'vueloInternacionalIda', id: 'idVueloInternacionalIda', tipo: 'I', sentido: 'Ida', label: 'Internacional ida' },
  { key: 'vueloInternacionalVuelta', id: 'idVueloInternacionalVuelta', tipo: 'I', sentido: 'Vuelta', label: 'Internacional vuelta' },
  { key: 'vueloNacionalIda', id: 'idVueloNacionalIda', tipo: 'N', sentido: 'Ida', label: 'Nacional ida' },
  { key: 'vueloNacionalVuelta', id: 'idVueloNacionalVuelta', tipo: 'N', sentido: 'Vuelta', label: 'Nacional vuelta' },
] as const;

export const Ruta = ({ vuelo }: { vuelo: IVueloResponse }) => (
  <Stack direction="row" alignItems="center" gap={1} sx={{ fontSize: 13 }}>
    <span>
      <b>{codigoAeropuerto(vuelo.aeropuertoOrigen?.aeropuerto)}</b> {nombreAeropuerto(vuelo.aeropuertoOrigen?.aeropuerto)}
    </span>
    <FlightIcon sx={{ fontSize: 14, transform: 'rotate(90deg)', color: colorTokens.text.muted }} />
    <span>
      <b>{codigoAeropuerto(vuelo.aeropuertoDestino?.aeropuerto)}</b> {nombreAeropuerto(vuelo.aeropuertoDestino?.aeropuerto)}
    </span>
  </Stack>
);

export const ChipReserva = ({ misma }: { misma: boolean }) =>
  misma ? <Chip color="info" label="Misma reserva" /> : <Chip label="Reserva aparte" />;

/** Línea de vuelo de P7 / V6 */
export const LineaVuelo = ({ vuelo, tipo, sentido }: { vuelo?: IVueloResponse | null; tipo: 'I' | 'N'; sentido: string }) => (
  <Box
    sx={{
      display: 'grid',
      gridTemplateColumns: { xs: '1fr', md: '170px 150px 1fr 140px 120px' },
      alignItems: 'center',
      gap: 1.5,
      py: 1.25,
      borderBottom: '1px solid',
      borderColor: colorTokens.page.borderLight,
      '&:last-of-type': { borderBottom: 'none' },
    }}
  >
    <Stack direction="row" alignItems="center" gap={1}>
      {tipo === 'I' ? <Chip color="primary" label="Internacional" /> : <Chip color="info" label="Nacional" />}
      <Typography sx={{ fontSize: 13, fontWeight: 600 }}>{sentido}</Typography>
    </Stack>
    {vuelo ? (
      <>
        <Box>
          <Typography sx={{ fontSize: 14, fontWeight: 700, color: 'primary.main' }}>{vuelo.numeroVuelo}</Typography>
          <Typography sx={{ fontSize: 12, color: 'text.secondary' }}>{vuelo.aerolinea}</Typography>
        </Box>
        <Ruta vuelo={vuelo} />
        <Typography sx={{ fontSize: 13 }}>{formatFechaHora(vuelo.fecha)}</Typography>
        <Box><ChipReserva misma={vuelo.mismaReserva} /></Box>
      </>
    ) : (
      <Typography sx={{ fontSize: 13, color: colorTokens.text.muted, gridColumn: { md: '2 / span 4' } }}>
        Sin vuelo cargado
      </Typography>
    )}
  </Box>
);

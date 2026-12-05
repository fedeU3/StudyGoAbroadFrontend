import { Box, Card, Stack, Typography } from '@mui/material';
import CheckIcon from '@mui/icons-material/Check';
import { colorTokens } from '../../../theme';

const PASOS = [
  { titulo: 'Programa', sub: 'Elegí el programa' },
  { titulo: 'Vuelos', sub: 'Vuelos del grupo' },
  { titulo: 'Pasajeros', sub: 'Elegí quiénes viajan' },
  { titulo: 'Confirmar', sub: 'Revisá y guardá' },
];

/** Stepper de 4 pasos de V1–V4 */
const Pasos = ({ actual }: { actual: number }) => (
  <Card sx={{ p: '20px 24px' }}>
    <Stack direction="row" alignItems="center" gap={1.5}>
      {PASOS.map((p, i) => {
        const hecho = i < actual;
        const activo = i === actual;
        return (
          <Stack key={p.titulo} direction="row" alignItems="center" gap={1.5} sx={{ flex: i < PASOS.length - 1 ? 1 : 'none' }}>
            <Stack direction="row" alignItems="center" gap={1.25}>
              <Box
                sx={{
                  width: 28,
                  height: 28,
                  borderRadius: '50%',
                  display: 'grid',
                  placeItems: 'center',
                  fontSize: 13,
                  fontWeight: 700,
                  flexShrink: 0,
                  bgcolor: hecho ? colorTokens.success.main : activo ? colorTokens.primary.main : '#fff',
                  color: hecho || activo ? '#fff' : colorTokens.text.muted,
                  border: hecho || activo ? 'none' : `1px solid ${colorTokens.grey[300]}`,
                }}
              >
                {hecho ? <CheckIcon sx={{ fontSize: 16 }} /> : i + 1}
              </Box>
              <Box sx={{ display: { xs: activo ? 'block' : 'none', md: 'block' } }}>
                <Typography sx={{ fontSize: 14, fontWeight: activo ? 600 : 500, color: activo || hecho ? colorTokens.text.primary : colorTokens.text.secondary }}>
                  {p.titulo}
                </Typography>
                <Typography sx={{ fontSize: 12, color: colorTokens.text.muted }}>{p.sub}</Typography>
              </Box>
            </Stack>
            {i < PASOS.length - 1 && (
              <Box sx={{ flex: 1, height: 2, minWidth: 16, bgcolor: hecho ? colorTokens.success.main : colorTokens.page.border }} />
            )}
          </Stack>
        );
      })}
    </Stack>
  </Card>
);

export default Pasos;

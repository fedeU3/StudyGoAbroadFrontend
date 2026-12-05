import { Box, Typography } from '@mui/material';
import { colorTokens } from '../theme';

type Props = { label: string; children: React.ReactNode; color?: string };

/** Etiqueta 12 SemiBold gris en mayúsculas + valor 14 Medium */
const Dato = ({ label, children, color }: Props) => (
  <Box sx={{ minWidth: 0 }}>
    <Typography
      sx={{
        fontSize: 12,
        fontWeight: 600,
        color: colorTokens.text.muted,
        textTransform: 'uppercase',
        letterSpacing: '0.05em',
        mb: 0.75,
      }}
    >
      {label}
    </Typography>
    <Box sx={{ fontSize: 14, fontWeight: 500, color: color ?? colorTokens.text.primary, wordBreak: 'break-word' }}>
      {children ?? '—'}
    </Box>
  </Box>
);

/** Grilla de datos de N columnas */
export const GrillaDatos = ({ columnas = 3, children }: { columnas?: number; children: React.ReactNode }) => (
  <Box
    sx={{
      display: 'grid',
      gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', md: `repeat(${columnas}, 1fr)` },
      gap: 2.5,
    }}
  >
    {children}
  </Box>
);

export default Dato;

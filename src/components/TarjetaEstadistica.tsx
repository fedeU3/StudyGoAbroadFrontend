import { Card, Typography } from '@mui/material';
import { colorTokens } from '../theme';

export type Tono = 'primary' | 'success' | 'warning' | 'error' | 'info';

const COLORES: Record<Tono, string> = {
  primary: colorTokens.primary.main,
  success: colorTokens.success.main,
  warning: colorTokens.warning.main,
  error: colorTokens.error.main,
  info: colorTokens.info.main,
};

type Props = { label: string; value: React.ReactNode; sub?: React.ReactNode; tono?: Tono; colorValor?: string };

/** StatCard: barra de color a la izquierda, etiqueta, número grande y aclaración */
const TarjetaEstadistica = ({ label, value, sub, tono = 'primary', colorValor }: Props) => (
  <Card
    sx={{
      position: 'relative',
      overflow: 'hidden',
      p: '18px 20px',
      pl: '24px',
      flex: 1,
      minWidth: 0,
      '&::before': {
        content: '""',
        position: 'absolute',
        left: 0,
        top: 0,
        bottom: 0,
        width: 4,
        backgroundColor: COLORES[tono],
      },
    }}
  >
    <Typography sx={{ fontSize: 12, fontWeight: 600, color: 'text.secondary' }}>{label}</Typography>
    <Typography sx={{ fontSize: 32, fontWeight: 700, lineHeight: '40px', mt: 0.5, color: colorValor }}>
      {value}
    </Typography>
    {sub && <Typography sx={{ fontSize: 12, color: colorTokens.text.muted, mt: 0.25 }}>{sub}</Typography>}
  </Card>
);

export default TarjetaEstadistica;

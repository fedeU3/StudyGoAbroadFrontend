import { Box, Stack, Typography } from '@mui/material';
import Migas, { Miga } from './Migas';

type Props = {
  title?: React.ReactNode;
  subtitle?: React.ReactNode;
  acciones?: React.ReactNode;
  migas?: Miga[];
};

/** Título de página 24 Bold, subtítulo 14 gris y acciones a la derecha */
const EncabezadoPagina = ({ title, subtitle, acciones, migas }: Props) => (
  <Stack gap={1.5}>
    {migas && <Migas items={migas} />}
    {(title || subtitle || acciones) && (
    <Stack
      direction={{ xs: 'column', sm: 'row' }}
      alignItems={{ xs: 'flex-start', sm: 'center' }}
      justifyContent="space-between"
      gap={2}
    >
      <Box>
        <Typography variant="h2" component="h1">
          {title}
        </Typography>
        {subtitle && (
          <Typography sx={{ mt: 0.75, color: 'text.secondary', fontSize: 14 }}>{subtitle}</Typography>
        )}
      </Box>
      {acciones && (
        <Stack direction="row" gap={1.5} flexWrap="wrap">
          {acciones}
        </Stack>
      )}
    </Stack>
    )}
  </Stack>
);

export default EncabezadoPagina;

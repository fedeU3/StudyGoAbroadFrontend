import { Box, Stack, Typography } from '@mui/material';
import AvatarIniciales from './Avatar';

type Props = { nombres: string; apellido: string; sub?: React.ReactNode; size?: number };

/** Avatar + nombre 14 SemiBold + texto secundario 12 */
const CeldaPersona = ({ nombres, apellido, sub, size = 36 }: Props) => (
  <Stack direction="row" alignItems="center" gap={1.5} minWidth={0}>
    <AvatarIniciales nombres={nombres} apellido={apellido} size={size} />
    <Box minWidth={0}>
      <Typography sx={{ fontSize: 14, fontWeight: 600 }} noWrap>
        {nombres} {apellido}
      </Typography>
      {sub && (
        <Typography sx={{ fontSize: 12, color: 'text.secondary', mt: 0.25 }} noWrap>
          {sub}
        </Typography>
      )}
    </Box>
  </Stack>
);

export default CeldaPersona;

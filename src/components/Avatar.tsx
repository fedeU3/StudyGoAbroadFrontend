import { Avatar as MuiAvatar } from '@mui/material';
import { colorTokens } from '../theme';
import { iniciales } from '../lib/utils/format';

type Props = { nombres?: string; apellido?: string; texto?: string; size?: number; oscuro?: boolean };

/** Círculo con iniciales: fondo #E8EEF8 y texto azul */
const AvatarIniciales = ({ nombres, apellido, texto, size = 36, oscuro }: Props) => (
  <MuiAvatar
    sx={{
      width: size,
      height: size,
      bgcolor: oscuro ? colorTokens.accent.main : colorTokens.primary.light,
      color: oscuro ? '#fff' : colorTokens.primary.main,
      fontSize: Math.round(size / 3),
      fontWeight: 600,
    }}
  >
    {texto ?? iniciales(nombres, apellido)}
  </MuiAvatar>
);

export default AvatarIniciales;

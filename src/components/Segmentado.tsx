import { Box, ButtonBase } from '@mui/material';
import { colorTokens } from '../theme';

type Props<T extends string> = {
  opciones: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
};

/** Control segmentado: fondo gris, opción elegida blanca */
const Segmentado = <T extends string>({ opciones, value, onChange }: Props<T>) => (
  <Box
    sx={{
      display: 'inline-flex',
      bgcolor: colorTokens.grey[100],
      p: 0.5,
      borderRadius: '8px',
      gap: 0.5,
      flexWrap: 'wrap',
    }}
  >
    {opciones.map((o) => {
      const activo = o.value === value;
      return (
        <ButtonBase
          key={o.value}
          onClick={() => onChange(o.value)}
          sx={{
            px: 2,
            py: 0.875,
            borderRadius: '6px',
            fontSize: 14,
            fontFamily: 'inherit',
            fontWeight: activo ? 600 : 500,
            color: activo ? colorTokens.text.primary : colorTokens.text.secondary,
            bgcolor: activo ? '#fff' : 'transparent',
            boxShadow: activo ? '0 1px 2px rgba(0,0,0,0.08)' : 'none',
          }}
        >
          {o.label}
        </ButtonBase>
      );
    })}
  </Box>
);

export default Segmentado;

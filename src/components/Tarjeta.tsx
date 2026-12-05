import { Card, Stack, SxProps, Theme, Typography } from '@mui/material';

type Props = {
  title?: React.ReactNode;
  /** Chip u otro elemento al lado del título */
  extra?: React.ReactNode;
  acciones?: React.ReactNode;
  subtitle?: React.ReactNode;
  children?: React.ReactNode;
  sx?: SxProps<Theme>;
  padding?: number | string;
};

/** Card con título 16 SemiBold, padding 24 y gap 20 */
const Tarjeta = ({ title, extra, acciones, subtitle, children, sx, padding = 3 }: Props) => (
  <Card sx={{ p: padding, display: 'flex', flexDirection: 'column', gap: 2.5, ...sx }}>
    {(title || acciones) && (
      <Stack gap={0.75}>
        <Stack direction="row" alignItems="center" justifyContent="space-between" gap={2} flexWrap="wrap">
          <Stack direction="row" alignItems="center" gap={1.25}>
            {title && (
              <Typography variant="h4" component="h2">
                {title}
              </Typography>
            )}
            {extra}
          </Stack>
          {acciones && (
            <Stack direction="row" gap={1} flexWrap="wrap">
              {acciones}
            </Stack>
          )}
        </Stack>
        {subtitle && <Typography sx={{ fontSize: 13, color: 'text.secondary' }}>{subtitle}</Typography>}
      </Stack>
    )}
    {children}
  </Card>
);

export default Tarjeta;

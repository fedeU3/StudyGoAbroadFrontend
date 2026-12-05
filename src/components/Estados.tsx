import { Box, Button, Card, Skeleton, Stack, Table, TableBody, TableCell, TableRow, Typography } from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import { colorTokens } from '../theme';

/** P2: estado vacío con ícono, título, texto y acción */
export const EstadoVacio = ({
  titulo,
  texto,
  accion,
  icono,
}: {
  titulo: React.ReactNode;
  texto?: React.ReactNode;
  accion?: React.ReactNode;
  icono?: React.ReactNode;
}) => (
  <Stack alignItems="center" textAlign="center" gap={1.5} sx={{ py: 7, px: 3 }}>
    <Box
      sx={{
        width: 56,
        height: 56,
        borderRadius: '50%',
        bgcolor: colorTokens.grey[100],
        display: 'grid',
        placeItems: 'center',
        color: colorTokens.text.muted,
      }}
    >
      {icono ?? <SearchIcon sx={{ fontSize: 28 }} />}
    </Box>
    <Typography sx={{ fontSize: 16, fontWeight: 600 }}>{titulo}</Typography>
    {texto && <Typography sx={{ fontSize: 14, color: 'text.secondary', maxWidth: 420 }}>{texto}</Typography>}
    {accion && <Box sx={{ mt: 1 }}>{accion}</Box>}
  </Stack>
);

/** E3: error al cargar, con reintentar */
export const EstadoError = ({ titulo, onRetry }: { titulo: string; onRetry?: () => void }) => (
  <Card>
    <Stack alignItems="center" textAlign="center" gap={1.5} sx={{ py: 7, px: 3 }}>
      <Box
        sx={{
          width: 56,
          height: 56,
          borderRadius: '50%',
          bgcolor: colorTokens.error.light,
          display: 'grid',
          placeItems: 'center',
          color: colorTokens.error.main,
        }}
      >
        <WarningAmberIcon sx={{ fontSize: 28 }} />
      </Box>
      <Typography sx={{ fontSize: 16, fontWeight: 600 }}>{titulo}</Typography>
      <Typography sx={{ fontSize: 14, color: 'text.secondary', maxWidth: 440 }}>
        Revisá tu conexión a internet e intentá de nuevo. Si el problema sigue, avisale al equipo técnico.
      </Typography>
      {onRetry && (
        <Button variant="contained" onClick={onRetry} sx={{ mt: 1 }}>
          Reintentar
        </Button>
      )}
    </Stack>
  </Card>
);

/** E2: filas skeleton para tablas */
export const FilasSkeleton = ({ filas = 6, columnas = 6, avatar = true }: { filas?: number; columnas?: number; avatar?: boolean }) => (
  <Table>
    <TableBody>
      {Array.from({ length: filas }).map((_, i) => (
        <TableRow key={i}>
          {Array.from({ length: columnas }).map((__, j) => (
            <TableCell key={j}>
              {j === 0 && avatar ? (
                <Stack direction="row" alignItems="center" gap={1.5}>
                  <Skeleton variant="circular" width={36} height={36} />
                  <Box flex={1}>
                    <Skeleton width="70%" height={16} />
                    <Skeleton width="50%" height={12} />
                  </Box>
                </Stack>
              ) : (
                <Skeleton width={j % 2 ? '60%' : '80%'} height={16} />
              )}
            </TableCell>
          ))}
        </TableRow>
      ))}
    </TableBody>
  </Table>
);

/** Carga de una página de detalle */
export const CargandoDetalle = () => (
  <Stack gap={3}>
    <Skeleton width={240} height={20} />
    <Card sx={{ p: 3 }}>
      <Stack direction="row" gap={2} alignItems="center">
        <Skeleton variant="circular" width={64} height={64} />
        <Box flex={1}>
          <Skeleton width="40%" height={28} />
          <Skeleton width="60%" height={18} />
        </Box>
      </Stack>
    </Card>
    <Card sx={{ p: 3 }}>
      {Array.from({ length: 4 }).map((_, i) => (
        <Skeleton key={i} height={22} />
      ))}
    </Card>
  </Stack>
);

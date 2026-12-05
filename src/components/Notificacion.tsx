import { Alert, Button, IconButton, Snackbar, SnackbarContent, Stack, Typography } from '@mui/material';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CloseIcon from '@mui/icons-material/Close';
import { colorTokens } from '../theme';

export type NotificacionProps = {
  open: boolean;
  content: string | React.ReactNode;
  severity: 'error' | 'info' | 'success' | 'warning';
  duration?: number;
  action?: { label: string; onClick: () => void };
  onClose: () => void;
};

/**
 * Snackbar de la app.
 * - Con acción (P17): fondo oscuro, ícono verde y botón naranja.
 * - Sin acción (E4): alerta rellena del color de la severidad.
 */
const Notificacion = ({ open, content, severity, duration, action, onClose }: NotificacionProps) => (
  <Snackbar
    open={open}
    autoHideDuration={duration ?? (action ? 8000 : 5000)}
    onClose={(_, reason) => reason !== 'clickaway' && onClose()}
    anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
  >
    {action ? (
      <SnackbarContent
        sx={{ minWidth: 344 }}
        message={
          <Stack direction="row" alignItems="center" gap={1.5}>
            <CheckCircleIcon sx={{ color: colorTokens.success.bright, fontSize: 20 }} />
            <Typography sx={{ color: '#fff', fontWeight: 500 }}>{content}</Typography>
          </Stack>
        }
        action={
          <>
            <Button
              size="small"
              onClick={() => {
                action.onClick();
                onClose();
              }}
              sx={{ color: colorTokens.accent.main, fontWeight: 600, textTransform: 'uppercase' }}
            >
              {action.label}
            </Button>
            <IconButton size="small" onClick={onClose} sx={{ color: '#fff' }}>
              <CloseIcon fontSize="small" />
            </IconButton>
          </>
        }
      />
    ) : (
      <Alert variant="filled" severity={severity} onClose={onClose} sx={{ color: '#fff', minWidth: 344 }}>
        {content}
      </Alert>
    )}
  </Snackbar>
);

export default Notificacion;

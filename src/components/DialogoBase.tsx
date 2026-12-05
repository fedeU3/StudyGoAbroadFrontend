import { Dialog, DialogActions, DialogContent, DialogProps, DialogTitle, IconButton, Stack, useMediaQuery, useTheme } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import { colorTokens } from '../theme';

type Props = {
  open: boolean;
  onClose: () => void;
  title: React.ReactNode;
  children: React.ReactNode;
  actions?: React.ReactNode;
  width?: number;
  maxWidth?: DialogProps['maxWidth'];
  /** Para envolver el contenido en un <form> */
  onSubmit?: (e: React.FormEvent<HTMLFormElement>) => void;
};

/** Diálogo con el formato del Figma: título 16 Bold con borde, cerrar, contenido 24 y acciones */
const DialogoBase = ({ open, onClose, title, children, actions, width = 560, maxWidth, onSubmit }: Props) => {
  const theme = useTheme();
  const mobile = useMediaQuery(theme.breakpoints.down('sm'));
  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullScreen={mobile}
      maxWidth={maxWidth ?? false}
      PaperProps={{
        sx: { width: mobile ? '100%' : width, maxWidth: '100%' },
        ...(onSubmit ? { component: 'form', onSubmit, noValidate: true } : {}),
      }}
    >
      <DialogTitle component="div">
        <Stack direction="row" alignItems="center" justifyContent="space-between" gap={2}>
          <span>{title}</span>
          <IconButton size="small" onClick={onClose} sx={{ color: colorTokens.text.muted, mr: -1 }}>
            <CloseIcon fontSize="small" />
          </IconButton>
        </Stack>
      </DialogTitle>
      <DialogContent>
        <Stack gap={2.5}>{children}</Stack>
      </DialogContent>
      {actions && <DialogActions>{actions}</DialogActions>}
    </Dialog>
  );
};

export default DialogoBase;

import { Button, Typography } from '@mui/material';
import DialogoBase from './DialogoBase';
import { colorTokens } from '../theme';

type Props = {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  texto: React.ReactNode;
  nota?: React.ReactNode;
  confirmar: string;
  peligro?: boolean;
  loading?: boolean;
};

/** P10, P13, V9: confirmación con texto, nota gris y botón rojo */
const DialogoConfirmar = ({ open, onClose, onConfirm, title, texto, nota, confirmar, peligro = true, loading }: Props) => (
  <DialogoBase
    open={open}
    onClose={onClose}
    title={title}
    width={480}
    actions={
      <>
        <Button variant="outlined" onClick={onClose}>
          Cancelar
        </Button>
        <Button
          variant="contained"
          color={peligro ? 'error' : 'primary'}
          onClick={onConfirm}
          disabled={loading}
        >
          {confirmar}
        </Button>
      </>
    }
  >
    <Typography sx={{ fontSize: 14, lineHeight: '20px' }}>{texto}</Typography>
    {nota && (
      <Typography sx={{ fontSize: 13, lineHeight: '18px', color: colorTokens.text.secondary }}>{nota}</Typography>
    )}
  </DialogoBase>
);

export default DialogoConfirmar;

import { Button, DialogProps } from '@mui/material';
import DialogoBase from './DialogoBase';

export type ModalGenericoProps = {
  open: boolean;
  title: string;
  content: string | React.ReactNode;
  maxWidth?: DialogProps['maxWidth'];
  onClose: () => void;
};

const ModalGenerico = ({ open, title, content, onClose }: ModalGenericoProps) => (
  <DialogoBase
    open={open}
    onClose={onClose}
    title={title}
    actions={
      <Button variant="contained" onClick={onClose}>
        Entendido
      </Button>
    }
  >
    {content}
  </DialogoBase>
);

export default ModalGenerico;

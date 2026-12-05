import { Alert } from '@mui/material';
import { useAuthContext } from '../lib/hooks/contextHooks/useAuthContext';

/** E1: aviso para LECTOR */
const AvisoSoloLectura = () => {
  const { isEditor } = useAuthContext();
  if (isEditor) return null;
  return (
    <Alert severity="info">
      Tenés permiso de solo lectura: podés consultar la información, pero no cargar ni modificar datos.
    </Alert>
  );
};

export default AvisoSoloLectura;

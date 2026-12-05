import DialogoConfirmar from '../DialogoConfirmar';
import { useQuitarPasajeroViaje } from '../../lib/hooks/useViajes';
import { useViewContext } from '../../lib/hooks/contextHooks/useViewContext';
import { mensajeDeError } from '../../lib/utils/errors';

type Props = {
  datos: { idViaje: number; idPasajero: number; nombre: string } | null;
  onClose: () => void;
};

/** V9 */
const DialogoQuitarDelViaje = ({ datos, onClose }: Props) => {
  const quitar = useQuitarPasajeroViaje();
  const { notification } = useViewContext();
  return (
    <DialogoConfirmar
      open={!!datos}
      onClose={onClose}
      title={`¿Quitar a ${datos?.nombre ?? ''} del viaje?`}
      texto="Deja de figurar en este viaje y en sus vuelos. Sus datos y sus pagos se conservan."
      confirmar="Quitar del viaje"
      loading={quitar.isPending}
      onConfirm={() =>
        datos &&
        quitar.mutate(
          { id: datos.idViaje, idPasajero: datos.idPasajero },
          {
            onSuccess: () => {
              notification.show({ content: `${datos.nombre} ya no está en el viaje`, severity: 'success' });
              onClose();
            },
            onError: (e) => notification.show({ content: mensajeDeError(e), severity: 'error' }),
          },
        )
      }
    />
  );
};

export default DialogoQuitarDelViaje;

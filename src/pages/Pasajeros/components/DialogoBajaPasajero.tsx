import DialogoConfirmar from '../../../components/DialogoConfirmar';
import { useEditarPasajero } from '../../../lib/hooks/usePasajeros';
import { useViewContext } from '../../../lib/hooks/contextHooks/useViewContext';
import { mensajeDeError } from '../../../lib/utils/errors';

type Props = {
  pasajero: { idPasajero: number; nombres: string; apellido: string } | null;
  onClose: () => void;
  onDone?: () => void;
};

/** P10 */
const DialogoBajaPasajero = ({ pasajero, onClose, onDone }: Props) => {
  const editar = useEditarPasajero();
  const { notification } = useViewContext();
  const nombre = pasajero ? `${pasajero.nombres} ${pasajero.apellido}` : '';
  return (
    <DialogoConfirmar
      open={!!pasajero}
      onClose={onClose}
      title={`¿Dar de baja a ${nombre}?`}
      texto="Va a dejar de aparecer en los listados. Sus viajes y pagos se conservan."
      nota="Para volver a encontrar el registro, activá “Mostrar dados de baja” en Pasajeros."
      confirmar="Dar de baja"
      loading={editar.isPending}
      onConfirm={() =>
        pasajero &&
        editar.mutate(
          { id: pasajero.idPasajero, data: { estado: 'B' } },
          {
            onSuccess: () => {
              notification.show({ content: `${nombre} quedó dado de baja`, severity: 'success' });
              onClose();
              onDone?.();
            },
            onError: (e) => notification.show({ content: mensajeDeError(e), severity: 'error' }),
          },
        )
      }
    />
  );
};

export default DialogoBajaPasajero;

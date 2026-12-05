import DialogoConfirmar from '../../../components/DialogoConfirmar';
import { useEditarContacto } from '../../../lib/hooks/usePasajeros';
import { useViewContext } from '../../../lib/hooks/contextHooks/useViewContext';
import { IContactoPasajeroResponse } from '../../../lib/responses/pasajeros';
import { mensajeDeError } from '../../../lib/utils/errors';

type Props = { contacto: IContactoPasajeroResponse | null; nombrePasajero: string; onClose: () => void };

/** P13 */
const DialogoBajaContacto = ({ contacto, nombrePasajero, onClose }: Props) => {
  const editar = useEditarContacto();
  const { notification } = useViewContext();
  const nombre = contacto ? `${contacto.nombres} ${contacto.apellido}` : '';
  return (
    <DialogoConfirmar
      open={!!contacto}
      onClose={onClose}
      title={`¿Dar de baja a ${nombre} como contacto?`}
      texto={`Deja de figurar como contacto de ${nombrePasajero}. Si hace falta, se puede volver a cargar.`}
      nota={`Si ${nombrePasajero} queda con menos de 2 contactos, su información pasa a figurar como incompleta en el listado de pasajeros.`}
      confirmar="Dar de baja"
      loading={editar.isPending}
      onConfirm={() =>
        contacto &&
        editar.mutate(
          { id: contacto.idPasajero, idContacto: contacto.idContacto, data: { estado: 'B' } },
          {
            onSuccess: () => {
              notification.show({ content: `${nombre} ya no figura como contacto`, severity: 'success' });
              onClose();
            },
            onError: (e) => notification.show({ content: mensajeDeError(e), severity: 'error' }),
          },
        )
      }
    />
  );
};

export default DialogoBajaContacto;

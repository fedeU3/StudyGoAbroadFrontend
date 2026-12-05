import { useEffect } from 'react';
import { Button } from '@mui/material';
import { useForm } from 'react-hook-form';
import DialogoBase from '../../../components/DialogoBase';
import { CamposContacto, ContactoForm, contactoADTO, contactoVacio } from './camposComunes';
import { useCrearContacto, useEditarContacto } from '../../../lib/hooks/usePasajeros';
import { useViewContext } from '../../../lib/hooks/contextHooks/useViewContext';
import { IContactoPasajeroResponse } from '../../../lib/responses/pasajeros';
import { mensajeDeError } from '../../../lib/utils/errors';

type Props = {
  open: boolean;
  onClose: () => void;
  idPasajero: number;
  nombrePasajero: string;
  contacto?: IContactoPasajeroResponse | null;
};

/** P12 Editar contacto (y alta desde "+ Agregar contacto") */
const DialogoContacto = ({ open, onClose, idPasajero, nombrePasajero, contacto }: Props) => {
  const { notification } = useViewContext();
  const crear = useCrearContacto();
  const editar = useEditarContacto();
  const { control, handleSubmit, reset } = useForm<ContactoForm>({ defaultValues: contactoVacio() });

  useEffect(() => {
    if (!open) return;
    reset(
      contacto
        ? {
            tipo: contacto.tipo,
            nombres: contacto.nombres,
            apellido: contacto.apellido,
            email: contacto.email ?? '',
            celular: contacto.celular,
            domicilio: contacto.domicilio ?? '',
            ocupacionLaboral: contacto.ocupacionLaboral ?? '',
          }
        : contactoVacio(),
    );
  }, [open, contacto, reset]);

  const onSubmit = (f: ContactoForm) => {
    const opciones = {
      onSuccess: () => {
        notification.show({ content: 'Contacto guardado correctamente', severity: 'success' as const });
        onClose();
      },
      onError: (e: unknown) => notification.show({ content: mensajeDeError(e), severity: 'error' }),
    };
    if (contacto) {
      const dto = contactoADTO(f);
      editar.mutate(
        { id: idPasajero, idContacto: contacto.idContacto, data: { ...dto, ocupacionLaboral: dto.ocupacionLaboral ?? '' } },
        opciones,
      );
    } else crear.mutate({ id: idPasajero, data: contactoADTO(f) }, opciones);
  };

  return (
    <DialogoBase
      open={open}
      onClose={onClose}
      width={600}
      title={contacto ? `Editar contacto · ${contacto.nombres} ${contacto.apellido}` : `Agregar contacto · ${nombrePasajero}`}
      onSubmit={handleSubmit(onSubmit)}
      actions={
        <>
          <Button variant="outlined" onClick={onClose}>Cancelar</Button>
          <Button type="submit" variant="contained" disabled={crear.isPending || editar.isPending}>
            Guardar contacto
          </Button>
        </>
      }
    >
      <CamposContacto control={control} />
    </DialogoBase>
  );
};

export default DialogoContacto;

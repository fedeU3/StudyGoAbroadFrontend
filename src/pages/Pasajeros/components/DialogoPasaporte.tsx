import { useEffect } from 'react';
import { Alert, Button } from '@mui/material';
import { useForm } from 'react-hook-form';
import DialogoBase from '../../../components/DialogoBase';
import { CamposPasaporte, PasaporteForm, pasaporteADTO, pasaporteVacio } from './camposComunes';
import { useCrearPasaporte, useEditarPasaporte } from '../../../lib/hooks/usePasajeros';
import { useViewContext } from '../../../lib/hooks/contextHooks/useViewContext';
import { IPasaporteResponse } from '../../../lib/responses/pasaportes';
import { mensajeDeError } from '../../../lib/utils/errors';

export type ModoPasaporte = 'cargar' | 'renovar' | 'editar';

type Props = {
  modo: ModoPasaporte | null;
  onClose: () => void;
  idPasajero: number;
  actual?: IPasaporteResponse | null;
};

const TITULOS: Record<ModoPasaporte, string> = {
  cargar: 'Cargar pasaporte',
  renovar: 'Cargar pasaporte renovado',
  editar: 'Editar pasaporte',
};

/** P6 (renovado), alta y edición del pasaporte */
const DialogoPasaporte = ({ modo, onClose, idPasajero, actual }: Props) => {
  const { notification } = useViewContext();
  const crear = useCrearPasaporte();
  const editar = useEditarPasaporte();
  const { control, handleSubmit, reset, getValues } = useForm<PasaporteForm>({ defaultValues: pasaporteVacio() });

  useEffect(() => {
    if (!modo) return;
    reset(
      modo === 'editar' && actual
        ? {
            numeroPasaporte: actual.numeroPasaporte,
            idPaisEmisor: actual.idPaisEmisor,
            fechaEmision: actual.fechaEmision,
            fechaVencimiento: actual.fechaVencimiento,
          }
        : pasaporteVacio(),
    );
  }, [modo, actual, reset]);

  const onSubmit = (f: PasaporteForm) => {
    const opciones = {
      onSuccess: () => {
        notification.show({ content: 'Pasaporte guardado correctamente', severity: 'success' as const });
        onClose();
      },
      onError: (e: unknown) => notification.show({ content: mensajeDeError(e), severity: 'error' }),
    };
    if (modo === 'editar') editar.mutate({ id: idPasajero, data: pasaporteADTO(f) }, opciones);
    else crear.mutate({ id: idPasajero, data: pasaporteADTO(f) }, opciones);
  };

  return (
    <DialogoBase
      open={!!modo}
      onClose={onClose}
      width={600}
      title={modo ? TITULOS[modo] : ''}
      onSubmit={handleSubmit(onSubmit)}
      actions={
        <>
          <Button variant="outlined" onClick={onClose}>Cancelar</Button>
          <Button type="submit" variant="contained" disabled={crear.isPending || editar.isPending}>
            Guardar pasaporte
          </Button>
        </>
      }
    >
      {modo === 'renovar' && actual && (
        <Alert severity="info">El pasaporte actual ({actual.numeroPasaporte}) queda guardado como historial.</Alert>
      )}
      <CamposPasaporte control={control} getValues={getValues} />
    </DialogoBase>
  );
};

export default DialogoPasaporte;

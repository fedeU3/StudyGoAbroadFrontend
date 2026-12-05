import { useEffect } from 'react';
import { Box, Button } from '@mui/material';
import { useForm } from 'react-hook-form';
import DialogoBase from '../../components/DialogoBase';
import { CampoAutocomplete, CampoSelect, CampoTexto, requerido } from '../../components/form/Campos';
import { usePaises, useTiposProgramas } from '../../lib/hooks/useCatalogos';
import { useCrearPrograma, useEditarPrograma } from '../../lib/hooks/useProgramas';
import { useViewContext } from '../../lib/hooks/contextHooks/useViewContext';
import { IProgramaResponse } from '../../lib/responses/programas';
import { esMontoValido, montoAInput, montoAString } from '../../lib/utils/format';
import { mensajeDeError } from '../../lib/utils/errors';
import { SIMBOLO_MONEDA } from '../../lib/constants/negocio';

type Form = {
  nombrePrograma: string;
  idTipoPrograma: number | string;
  institucionReceptora: string;
  idPaisDestino: number | string;
  idPaisExcursion: number | string;
  duracionPrograma: string;
  montoTotalViaje: string;
};

const vacio: Form = {
  nombrePrograma: '',
  idTipoPrograma: '',
  institucionReceptora: '',
  idPaisDestino: '',
  idPaisExcursion: '',
  duracionPrograma: '',
  montoTotalViaje: '',
};

type Props = { open: boolean; onClose: () => void; programa?: IProgramaResponse | null };

/** G3 Nuevo programa (y edición) */
const DialogoPrograma = ({ open, onClose, programa }: Props) => {
  const { notification } = useViewContext();
  const { paises } = usePaises();
  const { tiposProgramas } = useTiposProgramas();
  const crear = useCrearPrograma();
  const editar = useEditarPrograma();
  const { control, handleSubmit, reset } = useForm<Form>({ defaultValues: vacio });

  useEffect(() => {
    if (!open) return;
    reset(
      programa
        ? {
            nombrePrograma: programa.nombrePrograma,
            idTipoPrograma: programa.idTipoPrograma,
            institucionReceptora: programa.institucionReceptora,
            idPaisDestino: programa.idPaisDestino,
            idPaisExcursion: programa.idPaisExcursion,
            duracionPrograma: String(programa.duracionPrograma),
            montoTotalViaje: montoAInput(programa.montoTotalViaje),
          }
        : vacio,
    );
  }, [open, programa, reset]);

  const onSubmit = (f: Form) => {
    const data = {
      nombrePrograma: f.nombrePrograma.trim(),
      idTipoPrograma: Number(f.idTipoPrograma),
      institucionReceptora: f.institucionReceptora.trim(),
      idPaisDestino: Number(f.idPaisDestino),
      idPaisExcursion: Number(f.idPaisExcursion),
      duracionPrograma: Number(f.duracionPrograma),
      montoTotalViaje: montoAString(f.montoTotalViaje),
    };
    const opciones = {
      onSuccess: () => {
        notification.show({ content: 'Programa guardado correctamente', severity: 'success' as const });
        onClose();
      },
      onError: (e: unknown) => notification.show({ content: mensajeDeError(e), severity: 'error' }),
    };
    if (programa) editar.mutate({ id: programa.idPrograma, data }, opciones);
    else crear.mutate(data, opciones);
  };

  const opcionesPaises = paises.map((p) => ({ value: p.idPais, label: p.pais }));

  return (
    <DialogoBase
      open={open}
      onClose={onClose}
      width={640}
      title={programa ? `Editar programa · ${programa.nombrePrograma}` : 'Nuevo programa'}
      onSubmit={handleSubmit(onSubmit)}
      actions={
        <>
          <Button variant="outlined" onClick={onClose}>Cancelar</Button>
          <Button type="submit" variant="contained" disabled={crear.isPending || editar.isPending}>Guardar programa</Button>
        </>
      }
    >
      <CampoTexto control={control} name="nombrePrograma" label="Nombre del programa" required helperText="Hasta 50 caracteres."
        rules={{ required: requerido, maxLength: { value: 50, message: 'Hasta 50 caracteres.' } }} />
      <Box sx={{ display: 'grid', gap: 2.5, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' } }}>
        <CampoSelect control={control} name="idTipoPrograma" label="Tipo" required
          opciones={tiposProgramas.map((t) => ({ value: t.idTipoPrograma, label: t.tipoPrograma }))} rules={{ required: requerido }} />
        <CampoTexto control={control} name="institucionReceptora" label="Institución receptora" required
          rules={{ required: requerido, maxLength: { value: 100, message: 'Hasta 100 caracteres.' } }} />
        <CampoAutocomplete control={control} name="idPaisDestino" label="País de destino" required placeholder="Elegí el país" opciones={opcionesPaises} rules={{ required: requerido }} />
        <CampoAutocomplete control={control} name="idPaisExcursion" label="País de excursión" required placeholder="Elegí el país" opciones={opcionesPaises} rules={{ required: requerido }} />
        <CampoTexto control={control} name="duracionPrograma" label="Duración (días)" required type="number"
          rules={{ required: requerido, validate: (v) => Number(v) >= 1 || 'Tiene que ser al menos 1 día.' }} />
        <CampoTexto control={control} name="montoTotalViaje" label={`Monto total (${SIMBOLO_MONEDA})`} required
          helperText="Es el total del viaje; las cuotas se registran en Pagos."
          slotProps={{ inputLabel: { shrink: true }, htmlInput: { inputMode: 'decimal' } }}
          rules={{ required: requerido, validate: (v) => esMontoValido(String(v)) || 'Ingresá un monto mayor a cero.' }} />
      </Box>
    </DialogoBase>
  );
};

export default DialogoPrograma;

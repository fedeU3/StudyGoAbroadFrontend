import { useEffect, useMemo } from 'react';
import { Box, Button } from '@mui/material';
import { useForm } from 'react-hook-form';
import DialogoBase from '../../components/DialogoBase';
import { CampoAutocomplete, CampoTexto, requerido } from '../../components/form/Campos';
import { useCiudades, usePaises, useProvincias } from '../../lib/hooks/useCatalogos';
import { useCrearInstitucion, useEditarInstitucion } from '../../lib/hooks/useInstituciones';
import { useViewContext } from '../../lib/hooks/contextHooks/useViewContext';
import { IInstitucionResponse } from '../../lib/responses/instituciones';
import { mensajeDeError } from '../../lib/utils/errors';

type Form = { institucion: string; idPais: number | string; idProvincia: number | string; idCiudad: number | string };
type Props = { open: boolean; onClose: () => void; institucion?: IInstitucionResponse | null };

/** I3 Nueva institución (y edición) */
const DialogoInstitucion = ({ open, onClose, institucion }: Props) => {
  const { notification } = useViewContext();
  const { paises } = usePaises();
  const { provincias } = useProvincias();
  const { ciudades } = useCiudades();
  const crear = useCrearInstitucion();
  const editar = useEditarInstitucion();
  const argentina = paises.find((p) => p.pais.toLowerCase() === 'argentina')?.idPais ?? '';
  const { control, handleSubmit, reset, watch, setValue } = useForm<Form>({
    defaultValues: { institucion: '', idPais: '', idProvincia: '', idCiudad: '' },
  });

  useEffect(() => {
    if (!open) return;
    reset(
      institucion
        ? { institucion: institucion.institucion, idPais: institucion.idPais, idProvincia: institucion.idProvincia, idCiudad: institucion.idCiudad }
        : { institucion: '', idPais: argentina, idProvincia: '', idCiudad: '' },
    );
  }, [open, institucion, reset, argentina]);

  const idProvincia = watch('idProvincia');
  const opcionesCiudades = useMemo(
    () =>
      ciudades
        .filter((c) => !idProvincia || c.idProvincia === undefined || c.idProvincia === Number(idProvincia))
        .map((c) => ({ value: c.idCiudad, label: c.ciudad })),
    [ciudades, idProvincia],
  );

  const onSubmit = (f: Form) => {
    const data = {
      institucion: f.institucion.trim(),
      idPais: Number(f.idPais),
      idProvincia: Number(f.idProvincia),
      idCiudad: Number(f.idCiudad),
    };
    const opciones = {
      onSuccess: () => {
        notification.show({ content: 'Institución guardada correctamente', severity: 'success' as const });
        onClose();
      },
      onError: (e: unknown) => notification.show({ content: mensajeDeError(e), severity: 'error' }),
    };
    if (institucion) editar.mutate({ id: institucion.idInstitucion, data }, opciones);
    else crear.mutate(data, opciones);
  };

  return (
    <DialogoBase
      open={open}
      onClose={onClose}
      width={600}
      title={institucion ? `Editar institución · ${institucion.institucion}` : 'Nueva institución'}
      onSubmit={handleSubmit(onSubmit)}
      actions={
        <>
          <Button variant="outlined" onClick={onClose}>Cancelar</Button>
          <Button type="submit" variant="contained" disabled={crear.isPending || editar.isPending}>Guardar institución</Button>
        </>
      }
    >
      <CampoTexto control={control} name="institucion" label="Nombre" required helperText="Hasta 100 caracteres."
        rules={{ required: requerido, maxLength: { value: 100, message: 'Hasta 100 caracteres.' } }} />
      <CampoAutocomplete control={control} name="idPais" label="País" required placeholder="Elegí el país"
        opciones={paises.map((p) => ({ value: p.idPais, label: p.pais }))} rules={{ required: requerido }} />
      <Box sx={{ display: 'grid', gap: 2.5, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' } }}>
        <CampoAutocomplete control={control} name="idProvincia" label="Provincia" required placeholder="Elegí la provincia"
          opciones={provincias.map((p) => ({ value: p.idProvincia, label: p.provincia }))} rules={{ required: requerido }}
          onCambio={() => setValue('idCiudad', '')} />
        <CampoAutocomplete control={control} name="idCiudad" label="Ciudad" required placeholder="Elegí la ciudad"
          helperText="Elegí primero la provincia." disabled={!idProvincia} opciones={opcionesCiudades} rules={{ required: requerido }} />
      </Box>
    </DialogoBase>
  );
};

export default DialogoInstitucion;

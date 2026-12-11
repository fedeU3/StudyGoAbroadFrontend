import { useEffect, useMemo } from 'react';
import { Box, Button, Typography } from '@mui/material';
import { useForm } from 'react-hook-form';
import DialogoBase from '../../components/DialogoBase';
import { CampoAutocomplete, CampoTexto, requerido } from '../../components/form/Campos';
import { useCiudades, usePaises, useProvincias } from '../../lib/hooks/useCatalogos';
import { useCrearInstitucion, useEditarInstitucion } from '../../lib/hooks/useInstituciones';
import { useViewContext } from '../../lib/hooks/contextHooks/useViewContext';
import { IInstitucionResponse } from '../../lib/responses/instituciones';
import { mensajeDeError } from '../../lib/utils/errors';
import { esCuitValido, formatearCuit } from '../../lib/utils/cuit';

type Form = {
  institucion: string;
  idPais: number | string;
  idProvincia: number | string;
  idCiudad: number | string;
  cuit: string;
  personaContacto: string;
  direccion: string;
  email: string;
  telefono: string;
};
type Props = { open: boolean; onClose: () => void; institucion?: IInstitucionResponse | null };

const VACIO: Form = { institucion: '', idPais: '', idProvincia: '', idCiudad: '', cuit: '', personaContacto: '', direccion: '', email: '', telefono: '' };

const validarCuit = (valor: string | number) =>
  !String(valor).trim() || esCuitValido(String(valor)) || 'CUIT inválido: revisá los 11 números (formato XX-XXXXXXXX-X).';

// Mismas reglas que el backend; los campos de contacto son opcionales (pattern no valida vacíos)
const EMAIL = { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'El email no es válido.' };
const TELEFONO = {
  value: /^\+?(?=(?:\D*\d){6})[\d\s()-]+$/,
  message: 'Al menos 6 números. Podés usar espacios, guiones, paréntesis y + al inicio.',
};
const hasta = (n: number) => ({ value: n, message: `Hasta ${n} caracteres.` });

/** Texto vacío → null, para que el backend borre el dato */
const opcional = (valor: string) => valor.trim() || null;

/** I3 Nueva institución (y edición) */
const DialogoInstitucion = ({ open, onClose, institucion }: Props) => {
  const { notification } = useViewContext();
  const { paises } = usePaises();
  const { provincias } = useProvincias();
  const { ciudades } = useCiudades();
  const crear = useCrearInstitucion();
  const editar = useEditarInstitucion();
  const argentina = paises.find((p) => p.pais.toLowerCase() === 'argentina')?.idPais ?? '';
  const { control, handleSubmit, reset, watch, setValue } = useForm<Form>({ defaultValues: VACIO });

  useEffect(() => {
    if (!open) return;
    reset(
      institucion
        ? {
            institucion: institucion.institucion,
            idPais: institucion.idPais,
            idProvincia: institucion.idProvincia,
            idCiudad: institucion.idCiudad,
            cuit: institucion.cuit ?? '',
            personaContacto: institucion.personaContacto ?? '',
            direccion: institucion.direccion ?? '',
            email: institucion.email ?? '',
            telefono: institucion.telefono ?? '',
          }
        : { ...VACIO, idPais: argentina },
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
      cuit: opcional(formatearCuit(f.cuit)),
      personaContacto: opcional(f.personaContacto),
      direccion: opcional(f.direccion),
      email: opcional(f.email),
      telefono: opcional(f.telefono),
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
      <Box sx={{ display: 'grid', gap: 2.5, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' } }}>
        <CampoAutocomplete control={control} name="idPais" label="País" required placeholder="Elegí el país"
          opciones={paises.map((p) => ({ value: p.idPais, label: p.pais }))} rules={{ required: requerido }} />
        <CampoTexto control={control} name="cuit" label="CUIT (opcional)" placeholder="Ej.: 30-71234567-1"
          helperText="Con o sin guiones." rules={{ validate: validarCuit }} />
      </Box>
      <Box sx={{ display: 'grid', gap: 2.5, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' } }}>
        <CampoAutocomplete control={control} name="idProvincia" label="Provincia" required placeholder="Elegí la provincia"
          opciones={provincias.map((p) => ({ value: p.idProvincia, label: p.provincia }))} rules={{ required: requerido }}
          onCambio={() => setValue('idCiudad', '')} />
        <CampoAutocomplete control={control} name="idCiudad" label="Ciudad" required placeholder="Elegí la ciudad"
          helperText="Elegí primero la provincia." disabled={!idProvincia} opciones={opcionesCiudades} rules={{ required: requerido }} />
      </Box>
      <Typography sx={{ fontSize: 14, fontWeight: 600, mt: 1 }}>
        Contacto{' '}
        <Typography component="span" sx={{ fontSize: 13, fontWeight: 400, color: 'text.secondary' }}>(opcional)</Typography>
      </Typography>
      <CampoTexto control={control} name="personaContacto" label="Persona de contacto" placeholder="Ej.: María Pérez, secretaria"
        rules={{ maxLength: hasta(100) }} />
      <CampoTexto control={control} name="direccion" label="Dirección" placeholder="Ej.: Av. Sarmiento 450"
        rules={{ maxLength: hasta(150) }} />
      <Box sx={{ display: 'grid', gap: 2.5, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' } }}>
        <CampoTexto control={control} name="email" label="Email" type="email" placeholder="Ej.: secretaria@colegio.edu.ar"
          rules={{ pattern: EMAIL, maxLength: hasta(120) }} />
        <CampoTexto control={control} name="telefono" label="Teléfono" type="tel" placeholder="Ej.: 0381 421-1234"
          rules={{ pattern: TELEFONO, maxLength: hasta(30) }} />
      </Box>
    </DialogoBase>
  );
};

export default DialogoInstitucion;

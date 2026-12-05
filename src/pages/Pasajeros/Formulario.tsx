import { useEffect, useMemo } from 'react';
import { Box, Button, Card, Checkbox, Chip, FormControlLabel, Stack, Typography } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import { Controller, useFieldArray, useForm } from 'react-hook-form';
import { useNavigate, useParams } from 'react-router';
import EncabezadoPagina from '../../components/EncabezadoPagina';
import { CargandoDetalle, EstadoError } from '../../components/Estados';
import { CampoAutocomplete, CampoFecha, CampoSelect, CampoTexto, requerido } from '../../components/form/Campos';
import {
  CamposContacto,
  CamposPasaporte,
  ContactoForm,
  Grilla,
  PasaporteForm,
  contactoADTO,
  contactoVacio,
  pasaporteADTO,
  pasaporteCompleto,
  pasaporteVacio,
} from './components/camposComunes';
import { useCiudades, useProvincias } from '../../lib/hooks/useCatalogos';
import { useInstituciones } from '../../lib/hooks/useInstituciones';
import { useCrearContacto, useCrearPasajero, useCrearPasaporte, useEditarPasajero, usePasajero } from '../../lib/hooks/usePasajeros';
import { useViewContext } from '../../lib/hooks/contextHooks/useViewContext';
import { ROUTES, rutaPasajero } from '../../lib/constants/routes';
import { TIPOS_AUTORIZACION, TIPOS_CONTACTO } from '../../lib/constants/negocio';
import { IPasajeroDetalleResponse } from '../../lib/responses/pasajeros';
import { mensajeDeError } from '../../lib/utils/errors';
import { colorTokens } from '../../theme';

type Form = {
  nombres: string;
  apellido: string;
  dni: string;
  fechaNacimiento: string;
  nacionalidad: string;
  email: string;
  domicilio: string;
  idProvincia: number | string;
  idCiudad: number | string;
  idInstitucion: number | string;
  idFactura: string;
  linkETA: string;
  etaHecha: boolean;
  linkAutorizacion: string;
  tipoAutorizacion: string;
  autorizacionHecha: boolean;
  asistenciaViajero: string;
  asistenciaHecha: boolean;
  alergia: string;
  dieta: string;
  contactos: ContactoForm[];
  pasaporte: PasaporteForm;
};

const vacio: Form = {
  nombres: '',
  apellido: '',
  dni: '',
  fechaNacimiento: '',
  nacionalidad: 'Argentina',
  email: '',
  domicilio: '',
  idProvincia: '',
  idCiudad: '',
  idInstitucion: '',
  idFactura: '',
  linkETA: '',
  etaHecha: false,
  linkAutorizacion: '',
  tipoAutorizacion: '',
  autorizacionHecha: false,
  asistenciaViajero: '',
  asistenciaHecha: false,
  alergia: '',
  dieta: '',
  contactos: [contactoVacio('MADRE'), contactoVacio('PADRE')],
  pasaporte: pasaporteVacio(),
};

const desdePasajero = (p: IPasajeroDetalleResponse): Form => ({
  ...vacio,
  nombres: p.nombres,
  apellido: p.apellido,
  dni: p.dni,
  fechaNacimiento: p.fechaNacimiento,
  nacionalidad: p.nacionalidad,
  email: p.email,
  domicilio: p.domicilio,
  idProvincia: p.idProvincia,
  idCiudad: p.idCiudad,
  idInstitucion: p.idInstitucion,
  idFactura: p.idFactura,
  linkETA: p.linkETA ?? '',
  etaHecha: p.etaHecha,
  linkAutorizacion: p.linkAutorizacion ?? '',
  tipoAutorizacion: p.tipoAutorizacion ?? '',
  autorizacionHecha: p.autorizacionHecha,
  asistenciaViajero: p.asistenciaViajero ?? '',
  asistenciaHecha: p.asistenciaHecha,
  alergia: p.alergia ?? '',
  dieta: p.dieta ?? '',
  contactos: [],
});

const URL = { value: /^https?:\/\/\S+$/i, message: 'Tiene que ser un link que empiece con http:// o https://' };

const Seccion = ({ titulo, chip, texto, children }: { titulo: string; chip?: React.ReactNode; texto?: string; children: React.ReactNode }) => (
  <Card sx={{ p: 3, display: 'flex', flexDirection: 'column', gap: 2.5 }}>
    <Box>
      <Stack direction="row" alignItems="center" gap={1.25}>
        <Typography variant="h4" component="h2">{titulo}</Typography>
        {chip}
      </Stack>
      {texto && <Typography sx={{ fontSize: 13, color: 'text.secondary', mt: 0.75 }}>{texto}</Typography>}
    </Box>
    {children}
  </Card>
);

const Hecho = ({ control, name, label }: { control: ReturnType<typeof useForm<Form>>['control']; name: 'etaHecha' | 'autorizacionHecha' | 'asistenciaHecha'; label: string }) => (
  <Controller
    control={control}
    name={name}
    render={({ field }) => (
      <FormControlLabel control={<Checkbox checked={!!field.value} onChange={(e) => field.onChange(e.target.checked)} />} label={label} />
    )}
  />
);

/** P3 (alta) y edición del pasajero */
const FormularioPasajero = () => {
  const { id } = useParams();
  const idPasajero = Number(id) || 0;
  const editando = !!idPasajero;
  const navigate = useNavigate();
  const { notification } = useViewContext();
  const { pasajero, isLoading, error, refetch } = usePasajero(idPasajero);
  const { provincias } = useProvincias();
  const { ciudades } = useCiudades();
  const { instituciones } = useInstituciones();
  const crear = useCrearPasajero();
  const editar = useEditarPasajero();
  const crearContacto = useCrearContacto();
  const crearPasaporte = useCrearPasaporte();

  const { control, handleSubmit, reset, watch, setValue, getValues, formState } = useForm<Form>({ defaultValues: vacio });
  const { fields, append, remove } = useFieldArray({ control, name: 'contactos' });

  useEffect(() => {
    if (pasajero) reset(desdePasajero(pasajero));
  }, [pasajero, reset]);

  const idProvincia = watch('idProvincia');
  const opcionesCiudades = useMemo(
    () =>
      ciudades
        .filter((c) => !idProvincia || c.idProvincia === undefined || c.idProvincia === Number(idProvincia))
        .map((c) => ({ value: c.idCiudad, label: c.ciudad })),
    [ciudades, idProvincia],
  );

  const onSubmit = async (f: Form) => {
    const base = {
      idFactura: f.idFactura.trim(),
      nombres: f.nombres.trim(),
      apellido: f.apellido.trim(),
      dni: f.dni.trim(),
      fechaNacimiento: f.fechaNacimiento,
      nacionalidad: f.nacionalidad.trim(),
      domicilio: f.domicilio.trim(),
      email: f.email.trim(),
      idProvincia: Number(f.idProvincia),
      idCiudad: Number(f.idCiudad),
      idInstitucion: Number(f.idInstitucion),
      etaHecha: f.etaHecha,
      autorizacionHecha: f.autorizacionHecha,
      asistenciaHecha: f.asistenciaHecha,
    };
    try {
      if (editando) {
        await editar.mutateAsync({
          id: idPasajero,
          data: {
            ...base,
            alergia: f.alergia.trim() || null,
            dieta: f.dieta.trim() || null,
            linkETA: f.linkETA.trim() || null,
            linkAutorizacion: f.linkAutorizacion.trim() || null,
            tipoAutorizacion: (f.tipoAutorizacion || null) as 'MIGRACIONES' | 'ESCRIBANIA' | null,
            asistenciaViajero: f.asistenciaViajero.trim() || null,
          },
        });
        notification.show({ content: 'Pasajero guardado correctamente', severity: 'success' });
        navigate(rutaPasajero(idPasajero));
        return;
      }
      const { data: nuevo } = await crear.mutateAsync({
        ...base,
        alergia: f.alergia.trim() || undefined,
        dieta: f.dieta.trim() || undefined,
        linkETA: f.linkETA.trim() || undefined,
        linkAutorizacion: f.linkAutorizacion.trim() || undefined,
        tipoAutorizacion: (f.tipoAutorizacion || undefined) as 'MIGRACIONES' | 'ESCRIBANIA' | undefined,
        asistenciaViajero: f.asistenciaViajero.trim() || undefined,
      });
      // Contactos y pasaporte tienen endpoints propios: se cargan después del alta
      const pendientes: string[] = [];
      for (const c of f.contactos) {
        try {
          await crearContacto.mutateAsync({ id: nuevo.idPasajero, data: contactoADTO(c) });
        } catch (e) {
          pendientes.push(`contacto ${c.nombres} ${c.apellido}: ${mensajeDeError(e)}`);
        }
      }
      if (pasaporteCompleto(f.pasaporte)) {
        try {
          await crearPasaporte.mutateAsync({ id: nuevo.idPasajero, data: pasaporteADTO(f.pasaporte) });
        } catch (e) {
          pendientes.push(`pasaporte: ${mensajeDeError(e)}`);
        }
      }
      if (pendientes.length) {
        notification.show({
          content: `El pasajero se guardó, pero no se pudo cargar: ${pendientes.join('; ')}. Completalo desde la ficha.`,
          severity: 'warning',
          duration: 12000,
        });
      } else {
        notification.show({ content: 'Pasajero guardado correctamente', severity: 'success' });
      }
      navigate(rutaPasajero(nuevo.idPasajero));
    } catch (e) {
      notification.show({ content: mensajeDeError(e), severity: 'error' });
    }
  };

  if (editando && isLoading) return <CargandoDetalle />;
  if (editando && error) return <EstadoError titulo="No pudimos cargar el pasajero" onRetry={() => refetch()} />;

  const nombre = pasajero ? `${pasajero.nombres} ${pasajero.apellido}` : '';
  const cantidadContactos = fields.length;

  return (
    <Stack component="form" noValidate onSubmit={handleSubmit(onSubmit)} gap={3}>
      <EncabezadoPagina
        migas={
          editando
            ? [{ label: 'Pasajeros', to: ROUTES.pasajeros.path }, { label: nombre, to: rutaPasajero(idPasajero) }, { label: 'Editar' }]
            : [{ label: 'Pasajeros', to: ROUTES.pasajeros.path }, { label: 'Nuevo pasajero' }]
        }
        title={editando ? `Editar a ${nombre}` : 'Nuevo pasajero'}
        subtitle="Completá los datos. Los campos con * son obligatorios."
      />

      <Seccion titulo="Datos personales">
        <Grilla>
          <CampoTexto control={control} name="nombres" label="Nombres" required rules={{ required: requerido, maxLength: { value: 30, message: 'Hasta 30 caracteres.' } }} />
          <CampoTexto control={control} name="apellido" label="Apellido" required rules={{ required: requerido, maxLength: { value: 30, message: 'Hasta 30 caracteres.' } }} />
        </Grilla>
        <Grilla columnas={3}>
          <CampoTexto
            control={control}
            name="dni"
            label="DNI"
            required
            helperText="El DNI tiene que tener 8 números, sin puntos."
            slotProps={{ inputLabel: { shrink: true }, htmlInput: { inputMode: 'numeric', maxLength: 8 } }}
            rules={{ required: requerido, pattern: { value: /^\d{8}$/, message: 'El DNI tiene que tener 8 números, sin puntos.' } }}
          />
          <CampoFecha control={control} name="fechaNacimiento" label="Fecha de nacimiento" required disableFuture rules={{ required: requerido }} />
          <CampoTexto control={control} name="nacionalidad" label="Nacionalidad" required rules={{ required: requerido, maxLength: { value: 30, message: 'Hasta 30 caracteres.' } }} />
        </Grilla>
      </Seccion>

      <Seccion titulo="Domicilio y contacto">
        <Grilla>
          <CampoTexto control={control} name="email" label="Email" type="email" required rules={{ required: requerido, pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'El email no es válido.' } }} />
          <CampoTexto control={control} name="domicilio" label="Domicilio" required rules={{ required: requerido, maxLength: { value: 120, message: 'Hasta 120 caracteres.' } }} />
        </Grilla>
        <Grilla>
          <CampoAutocomplete
            control={control}
            name="idProvincia"
            label="Provincia"
            required
            placeholder="Elegí la provincia"
            helperText="Escribí para buscar."
            opciones={provincias.map((p) => ({ value: p.idProvincia, label: p.provincia }))}
            rules={{ required: requerido }}
            onCambio={() => setValue('idCiudad', '')}
          />
          <CampoAutocomplete
            control={control}
            name="idCiudad"
            label="Ciudad"
            required
            placeholder="Elegí la ciudad"
            helperText="Se muestran las ciudades de la provincia elegida."
            disabled={!idProvincia}
            opciones={opcionesCiudades}
            rules={{ required: requerido }}
          />
        </Grilla>
      </Seccion>

      {!editando && (
        <Seccion
          titulo="Contactos (padres / tutores)"
          chip={<Chip color={cantidadContactos >= 2 ? 'success' : 'warning'} label="Al menos 2" />}
          texto="En general los pasajeros son menores de edad: cargá los datos de los dos padres o tutores."
        >
          {fields.map((f, i) => {
            const tipo = watch(`contactos.${i}.tipo`);
            return (
              <Box key={f.id} sx={{ bgcolor: colorTokens.grey[50], border: '1px solid', borderColor: 'divider', borderRadius: '8px', p: 2.5, display: 'flex', flexDirection: 'column', gap: 2.5 }}>
                <Stack direction="row" alignItems="center" justifyContent="space-between">
                  <Typography sx={{ fontSize: 14, fontWeight: 600 }}>
                    Contacto {i + 1}
                    {tipo ? ` · ${TIPOS_CONTACTO.find((t) => t.value === tipo)?.label}` : ''}
                  </Typography>
                  <Button size="small" color="error" onClick={() => remove(i)}>Quitar</Button>
                </Stack>
                <CamposContacto control={control} prefijo={`contactos.${i}.`} />
              </Box>
            );
          })}
          <Box>
            <Button variant="outlined" startIcon={<AddIcon />} onClick={() => append(contactoVacio('TUTOR'))}>
              Agregar contacto
            </Button>
          </Box>
        </Seccion>
      )}

      <Seccion titulo="Institución y facturación">
        <Grilla>
          <CampoAutocomplete
            control={control}
            name="idInstitucion"
            label="Institución"
            required
            placeholder="Elegí la institución"
            helperText="Si no está en la lista, primero cargala en Instituciones."
            opciones={instituciones.map((i) => ({ value: i.idInstitucion, label: i.institucion }))}
            rules={{ required: requerido }}
          />
          <CampoTexto control={control} name="idFactura" label="N° de factura" required rules={{ required: requerido, maxLength: { value: 100, message: 'Hasta 100 caracteres.' } }} />
        </Grilla>
      </Seccion>

      {!editando && (
        <Seccion titulo="Pasaporte" chip={<Chip label="Opcional" />} texto="Si todavía no lo tiene, dejalo vacío y cargalo después desde la ficha del pasajero.">
          <CamposPasaporte control={control} getValues={getValues} prefijo="pasaporte." opcional />
          <Typography sx={{ fontSize: 12, color: 'text.secondary' }}>Si completás un dato del pasaporte, completá los cuatro.</Typography>
        </Seccion>
      )}

      <Seccion titulo="Documentación del viaje" chip={<Chip label="Opcional" />} texto="Pegá el link de cada trámite y marcalo como hecho cuando esté listo. Se puede completar después, desde la ficha.">
        <Stack direction={{ xs: 'column', sm: 'row' }} gap={2} alignItems={{ sm: 'flex-start' }}>
          <Box flex={1}>
            <CampoTexto control={control} name="linkETA" label="Link de ETA" placeholder="https://" helperText="Autorización electrónica de viaje, si el destino o la excursión la piden." rules={{ pattern: URL }} />
          </Box>
          <Box sx={{ pt: 1, minWidth: 180 }}><Hecho control={control} name="etaHecha" label="ETA hecha" /></Box>
        </Stack>
        <Stack direction={{ xs: 'column', sm: 'row' }} gap={2} alignItems={{ sm: 'flex-start' }}>
          <Box flex={2}>
            <CampoTexto control={control} name="linkAutorizacion" label="Link de autorización" placeholder="https://" helperText="Autorización de viaje para menores." rules={{ pattern: URL }} />
          </Box>
          <Box flex={1}>
            <CampoSelect
              control={control}
              name="tipoAutorizacion"
              label="Tipo de autorización"
              helperText="Migraciones o Escribanía."
              placeholder="Sin definir"
              opciones={[{ value: '', label: 'Sin definir' }, ...TIPOS_AUTORIZACION]}
            />
          </Box>
          <Box sx={{ pt: 1, minWidth: 180 }}><Hecho control={control} name="autorizacionHecha" label="Autorización hecha" /></Box>
        </Stack>
        <Stack direction={{ xs: 'column', sm: 'row' }} gap={2} alignItems={{ sm: 'flex-start' }}>
          <Box flex={1}>
            <CampoTexto control={control} name="asistenciaViajero" label="Asistencia al viajero" helperText="Empresa y plan. Hasta 60 caracteres." slotProps={{ inputLabel: { shrink: true }, htmlInput: { maxLength: 60 } }} />
          </Box>
          <Box sx={{ pt: 1, minWidth: 180 }}><Hecho control={control} name="asistenciaHecha" label="Asistencia hecha" /></Box>
        </Stack>
      </Seccion>

      <Seccion titulo="Salud y alimentación" chip={<Chip label="Opcional" />} texto="Dejá los campos vacíos si no corresponde.">
        <Grilla>
          <CampoTexto control={control} name="alergia" label="Alergias" placeholder="Ej.: maní, penicilina" rules={{ maxLength: { value: 120, message: 'Hasta 120 caracteres.' } }} />
          <CampoTexto control={control} name="dieta" label="Dieta" placeholder="Ej.: vegetariana, celíaca" rules={{ maxLength: { value: 120, message: 'Hasta 120 caracteres.' } }} />
        </Grilla>
      </Seccion>

      <Stack direction="row" justifyContent="flex-end" gap={1.5}>
        <Button variant="outlined" onClick={() => navigate(editando ? rutaPasajero(idPasajero) : ROUTES.pasajeros.path)}>
          Cancelar
        </Button>
        <Button type="submit" variant="contained" disabled={formState.isSubmitting}>
          Guardar pasajero
        </Button>
      </Stack>
    </Stack>
  );
};

export default FormularioPasajero;

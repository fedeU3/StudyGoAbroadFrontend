// Bloques de campos que se repiten entre el alta del pasajero y los diálogos de la ficha
import { Box } from '@mui/material';
import { Control, FieldValues, Path, UseFormGetValues } from 'react-hook-form';
import dayjs from 'dayjs';
import { CampoAutocomplete, CampoFecha, CampoSelect, CampoTexto, requerido } from '../../../components/form/Campos';
import { TIPOS_CONTACTO } from '../../../lib/constants/negocio';
import { usePaises } from '../../../lib/hooks/useCatalogos';

export const Grilla = ({ children, columnas = 2 }: { children: React.ReactNode; columnas?: number }) => (
  <Box sx={{ display: 'grid', gap: 2.5, gridTemplateColumns: { xs: '1fr', sm: `repeat(${columnas}, 1fr)` } }}>{children}</Box>
);

export type ContactoForm = {
  idContacto?: number;
  tipo: string;
  nombres: string;
  apellido: string;
  email: string;
  celular: string;
  domicilio: string;
  ocupacionLaboral: string;
};

export const contactoVacio = (tipo = ''): ContactoForm => ({
  tipo,
  nombres: '',
  apellido: '',
  email: '',
  celular: '',
  domicilio: '',
  ocupacionLaboral: '',
});

const EMAIL = { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'El email no es válido.' };
const CELULAR = {
  value: /^\+?\d{7,15}$/,
  message: 'Entre 7 y 15 números, sin espacios ni guiones. Puede empezar con +.',
};

/** Campos de un contacto (padre, madre o tutor). prefijo: "contactos.0." o "" */
export const CamposContacto = <T extends FieldValues>({ control, prefijo = '' }: { control: Control<T>; prefijo?: string }) => {
  const n = (campo: string) => `${prefijo}${campo}` as Path<T>;
  return (
    <>
      <Grilla>
        <CampoSelect control={control} name={n('tipo')} label="Tipo" required opciones={[...TIPOS_CONTACTO]} rules={{ required: requerido }} />
        <CampoTexto control={control} name={n('ocupacionLaboral')} label="Ocupación laboral" rules={{ maxLength: { value: 60, message: 'Hasta 60 caracteres.' } }} />
      </Grilla>
      <Grilla>
        <CampoTexto control={control} name={n('nombres')} label="Nombres" required rules={{ required: requerido, maxLength: { value: 30, message: 'Hasta 30 caracteres.' } }} />
        <CampoTexto control={control} name={n('apellido')} label="Apellido" required rules={{ required: requerido, maxLength: { value: 30, message: 'Hasta 30 caracteres.' } }} />
      </Grilla>
      <Grilla>
        <CampoTexto control={control} name={n('email')} label="Email" type="email" required rules={{ required: requerido, pattern: EMAIL, maxLength: { value: 120, message: 'Hasta 120 caracteres.' } }} />
        <CampoTexto control={control} name={n('celular')} label="Celular" required placeholder="Ej.: 5491155550000" rules={{ required: requerido, pattern: CELULAR }} />
      </Grilla>
      <CampoTexto control={control} name={n('domicilio')} label="Domicilio" required rules={{ required: requerido, maxLength: { value: 120, message: 'Hasta 120 caracteres.' } }} />
    </>
  );
};

export const contactoADTO = (c: ContactoForm) => ({
  tipo: c.tipo as 'MADRE' | 'PADRE' | 'TUTOR',
  nombres: c.nombres.trim(),
  apellido: c.apellido.trim(),
  celular: c.celular.trim(),
  email: c.email.trim() || undefined,
  domicilio: c.domicilio.trim() || undefined,
  ocupacionLaboral: c.ocupacionLaboral.trim() || undefined,
});

export type PasaporteForm = {
  numeroPasaporte: string;
  idPaisEmisor: string | number;
  fechaEmision: string;
  fechaVencimiento: string;
};

export const pasaporteVacio = (): PasaporteForm => ({ numeroPasaporte: '', idPaisEmisor: '', fechaEmision: '', fechaVencimiento: '' });

export const pasaporteCompleto = (p: PasaporteForm) =>
  !!(p.numeroPasaporte && p.idPaisEmisor && p.fechaEmision && p.fechaVencimiento);
export const pasaporteVacioForm = (p: PasaporteForm) =>
  !p.numeroPasaporte && !p.idPaisEmisor && !p.fechaEmision && !p.fechaVencimiento;

/**
 * Campos del pasaporte. Si opcional, se valida que estén los cuatro o ninguno.
 */
export const CamposPasaporte = <T extends FieldValues>({
  control,
  getValues,
  prefijo = '',
  opcional = false,
}: {
  control: Control<T>;
  getValues: UseFormGetValues<T>;
  prefijo?: string;
  opcional?: boolean;
}) => {
  const { paises } = usePaises();
  const n = (campo: string) => `${prefijo}${campo}` as Path<T>;
  const pasaporte = () => (prefijo ? getValues(prefijo.slice(0, -1) as Path<T>) : getValues()) as unknown as PasaporteForm;
  const obligatorio = (v: unknown) =>
    (opcional && pasaporteVacioForm(pasaporte())) || (v !== '' && v !== undefined && v !== null) || 'Completá los cuatro datos del pasaporte.';
  return (
    <>
      <Grilla>
        <CampoTexto
          control={control}
          name={n('numeroPasaporte')}
          label="Número"
          required={!opcional}
          helperText="Entre 6 y 9 letras o números, en mayúsculas."
          slotProps={{ inputLabel: { shrink: true }, htmlInput: { style: { textTransform: 'uppercase' }, maxLength: 9 } }}
          rules={{
            validate: {
              obligatorio,
              formato: (v: string) => !v || /^[A-Za-z0-9]{6,9}$/.test(v) || 'Entre 6 y 9 letras o números.',
            },
          }}
        />
        <CampoAutocomplete
          control={control}
          name={n('idPaisEmisor')}
          label="País emisor"
          required={!opcional}
          placeholder="Elegí el país"
          opciones={paises.map((p) => ({ value: p.idPais, label: p.pais }))}
          rules={{ validate: { obligatorio } }}
        />
      </Grilla>
      <Grilla>
        <CampoFecha control={control} name={n('fechaEmision')} label="Fecha de emisión" required={!opcional} disableFuture rules={{ validate: obligatorio }} />
        <CampoFecha
          control={control}
          name={n('fechaVencimiento')}
          label="Fecha de vencimiento"
          required={!opcional}
          helperText="Tiene que ser posterior a la fecha de emisión."
          rules={{
            validate: (v: string) => {
              const ob = obligatorio(v);
              if (ob !== true) return ob;
              const em = pasaporte().fechaEmision;
              return !v || !em || dayjs(v).isAfter(dayjs(em)) || 'Tiene que ser posterior a la fecha de emisión.';
            },
          }}
        />
      </Grilla>
    </>
  );
};

export const pasaporteADTO = (p: PasaporteForm) => ({
  numeroPasaporte: p.numeroPasaporte.trim().toUpperCase(),
  idPaisEmisor: Number(p.idPaisEmisor),
  fechaEmision: p.fechaEmision,
  fechaVencimiento: p.fechaVencimiento,
});

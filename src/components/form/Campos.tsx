// Campos de formulario conectados a react-hook-form
import { Autocomplete, MenuItem, TextField, TextFieldProps } from '@mui/material';
import { DatePicker, DatePickerProps } from '@mui/x-date-pickers';
import dayjs, { Dayjs } from 'dayjs';
import { Control, Controller, FieldPath, FieldValues, RegisterOptions } from 'react-hook-form';

type Base<T extends FieldValues> = {
  control: Control<T>;
  name: FieldPath<T>;
  rules?: Omit<RegisterOptions<T, FieldPath<T>>, 'valueAsNumber' | 'valueAsDate' | 'setValueAs' | 'disabled'>;
};

export const CampoTexto = <T extends FieldValues>({
  control,
  name,
  rules,
  helperText,
  ...props
}: Base<T> & TextFieldProps) => (
  <Controller
    control={control}
    name={name}
    rules={rules}
    render={({ field, fieldState }) => (
      <TextField
        {...props}
        {...field}
        value={field.value ?? ''}
        error={!!fieldState.error}
        helperText={fieldState.error?.message ?? helperText}
      />
    )}
  />
);

export type Opcion = { value: string | number; label: string };

export const CampoSelect = <T extends FieldValues>({
  control,
  name,
  rules,
  opciones,
  helperText,
  placeholder,
  ...props
}: Base<T> & TextFieldProps & { opciones: Opcion[] }) => (
  <Controller
    control={control}
    name={name}
    rules={rules}
    render={({ field, fieldState }) => (
      <TextField
        {...props}
        {...field}
        select
        value={field.value ?? ''}
        error={!!fieldState.error}
        helperText={fieldState.error?.message ?? helperText}
        slotProps={{
          inputLabel: { shrink: true },
          select: {
            displayEmpty: true,
            renderValue: (v) =>
              v === '' || v === undefined || v === null ? (
                <span style={{ color: '#94A3B8' }}>{placeholder ?? 'Elegí una opción'}</span>
              ) : (
                (opciones.find((o) => String(o.value) === String(v))?.label ?? String(v))
              ),
          },
        }}
      >
        {opciones.map((o) => (
          <MenuItem key={o.value} value={o.value}>
            {o.label}
          </MenuItem>
        ))}
      </TextField>
    )}
  />
);

/** Autocomplete que guarda el value (id) de la opción */
export const CampoAutocomplete = <T extends FieldValues>({
  control,
  name,
  rules,
  opciones,
  label,
  placeholder,
  helperText,
  disabled,
  required,
  onCambio,
}: Base<T> & {
  opciones: Opcion[];
  label: string;
  placeholder?: string;
  helperText?: string;
  disabled?: boolean;
  required?: boolean;
  onCambio?: (value: string | number | null) => void;
}) => (
  <Controller
    control={control}
    name={name}
    rules={rules}
    render={({ field, fieldState }) => (
      <Autocomplete
        options={opciones}
        disabled={disabled}
        value={opciones.find((o) => String(o.value) === String(field.value)) ?? null}
        onChange={(_, o) => {
          field.onChange(o ? o.value : '');
          onCambio?.(o ? o.value : null);
        }}
        isOptionEqualToValue={(a, b) => a.value === b.value}
        getOptionLabel={(o) => o.label}
        noOptionsText="Sin resultados"
        renderInput={(params) => (
          <TextField
            {...params}
            label={label}
            required={required}
            placeholder={placeholder}
            error={!!fieldState.error}
            helperText={fieldState.error?.message ?? helperText}
            onBlur={field.onBlur}
            slotProps={{ inputLabel: { shrink: true } }}
          />
        )}
      />
    )}
  />
);

/** DatePicker que guarda la fecha como string YYYY-MM-DD */
export const CampoFecha = <T extends FieldValues>({
  control,
  name,
  rules,
  label,
  helperText,
  required,
  disabled,
  ...props
}: Base<T> & {
  label: string;
  helperText?: string;
  required?: boolean;
  disabled?: boolean;
} & Omit<DatePickerProps<Dayjs>, 'value' | 'onChange' | 'label'>) => (
  <Controller
    control={control}
    name={name}
    rules={{
      ...rules,
      validate: {
        valida: (v: string) => !v || dayjs(v).isValid() || 'La fecha no es válida.',
        ...(typeof rules?.validate === 'function' ? { propia: rules.validate } : rules?.validate),
      },
    }}
    render={({ field, fieldState }) => (
      <DatePicker
        {...props}
        label={label}
        disabled={disabled}
        format="DD/MM/YYYY"
        value={field.value ? dayjs(field.value) : null}
        onChange={(d) => field.onChange(d && d.isValid() ? d.format('YYYY-MM-DD') : d ? 'invalida' : '')}
        slotProps={{
          textField: {
            required,
            fullWidth: true,
            onBlur: field.onBlur,
            error: !!fieldState.error,
            helperText: fieldState.error?.message ?? helperText,
            InputLabelProps: { shrink: true },
          },
        }}
      />
    )}
  />
);

export const requerido = 'Este dato es obligatorio.';

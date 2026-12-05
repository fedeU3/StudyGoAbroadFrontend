import { Autocomplete, Box, TextField, Typography } from '@mui/material';
import { IVueloResponse, TipoVuelo } from '../lib/responses/vuelos';
import { etiquetaVuelo } from '../lib/utils/viajes';
import { formatFechaHora } from '../lib/utils/format';

type Props = {
  label: string;
  tipo: TipoVuelo;
  vuelos: IVueloResponse[];
  value: IVueloResponse | null;
  onChange: (v: IVueloResponse | null) => void;
  required?: boolean;
  helperText?: string;
  error?: string;
  placeholder?: string;
};

/** Selector de vuelo: muestra solo los vuelos del tipo del tramo (I o N) */
const SelectorVuelo = ({ label, tipo, vuelos, value, onChange, required, helperText, error, placeholder = 'Sin vuelo asignado' }: Props) => {
  const opciones = vuelos.filter((v) => v.tipoVuelo === tipo);
  if (value && !opciones.some((o) => o.idVuelo === value.idVuelo)) opciones.unshift(value);
  return (
    <Autocomplete
      options={opciones}
      value={value}
      onChange={(_, v) => onChange(v)}
      getOptionLabel={etiquetaVuelo}
      isOptionEqualToValue={(a, b) => a.idVuelo === b.idVuelo}
      noOptionsText="No hay vuelos cargados de este tipo"
      renderOption={({ key, ...props }, v) => (
        <li key={key} {...props}>
          <Box>
            <Typography sx={{ fontSize: 14, fontWeight: 600 }}>{etiquetaVuelo(v)}</Typography>
            <Typography sx={{ fontSize: 12, color: 'text.secondary' }}>{formatFechaHora(v.fecha)}</Typography>
          </Box>
        </li>
      )}
      renderInput={(params) => (
        <TextField
          {...params}
          label={label}
          required={required}
          placeholder={placeholder}
          error={!!error}
          helperText={error ?? helperText ?? (value ? formatFechaHora(value.fecha) : undefined)}
          slotProps={{ inputLabel: { shrink: true } }}
        />
      )}
    />
  );
};

export default SelectorVuelo;

/** Valida que cada vuelta sea posterior a su ida y que no haya vuelta sin ida */
export const validarTramos = (v: {
  vueloInternacionalIda: IVueloResponse | null;
  vueloInternacionalVuelta: IVueloResponse | null;
  vueloNacionalIda: IVueloResponse | null;
  vueloNacionalVuelta: IVueloResponse | null;
}) => {
  const errores: Record<string, string> = {};
  const par = (ida: IVueloResponse | null, vuelta: IVueloResponse | null, clave: string) => {
    if (vuelta && !ida) errores[clave] = 'No se puede cargar la vuelta sin la ida.';
    else if (ida && vuelta && new Date(vuelta.fecha) <= new Date(ida.fecha))
      errores[clave] = 'Tiene que ser posterior al vuelo de ida.';
  };
  par(v.vueloInternacionalIda, v.vueloInternacionalVuelta, 'vueloInternacionalVuelta');
  par(v.vueloNacionalIda, v.vueloNacionalVuelta, 'vueloNacionalVuelta');
  return errores;
};

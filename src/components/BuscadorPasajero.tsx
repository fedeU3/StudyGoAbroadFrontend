import { useState } from 'react';
import { Autocomplete, InputAdornment, TextField } from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import { usePasajeros } from '../lib/hooks/usePasajeros';
import { useDebounce } from '../lib/hooks/useDebounce';
import { IPasajeroResponse } from '../lib/responses/pasajeros';
import { formatDni } from '../lib/utils/format';
import CeldaPersona from './CeldaPersona';

type Props = {
  label?: string;
  placeholder?: string;
  value?: IPasajeroResponse | null;
  onChange: (pasajero: IPasajeroResponse | null) => void;
};

/** Buscador de pasajeros por nombre, apellido o DNI (GET /pasajeros?search=) */
const BuscadorPasajero = ({
  label = 'Pasajero',
  placeholder = 'Escribí nombre, apellido o DNI',
  value = null,
  onChange,
}: Props) => {
  const [texto, setTexto] = useState('');
  const search = useDebounce(texto.trim());
  const { pasajeros, isFetching } = usePasajeros({ search, limit: 8 }, search.length >= 2);

  return (
    <Autocomplete
      options={search.length >= 2 ? pasajeros : []}
      value={value}
      loading={isFetching}
      filterOptions={(o) => o}
      onChange={(_, p) => onChange(p)}
      onInputChange={(_, v) => setTexto(v)}
      getOptionLabel={(p) => `${p.nombres} ${p.apellido}`}
      isOptionEqualToValue={(a, b) => a.idPasajero === b.idPasajero}
      noOptionsText={search.length < 2 ? 'Escribí al menos 2 letras' : 'No encontramos pasajeros'}
      loadingText="Buscando…"
      renderOption={({ key, ...props }, p) => (
        <li key={key} {...props}>
          <CeldaPersona
            nombres={p.nombres}
            apellido={p.apellido}
            size={32}
            sub={`DNI ${formatDni(p.dni)}${p.institucion ? ` · ${p.institucion.institucion}` : ''}`}
          />
        </li>
      )}
      renderInput={(params) => (
        <TextField
          {...params}
          label={label}
          placeholder={placeholder}
          slotProps={{
            inputLabel: { shrink: true },
            input: {
              ...params.InputProps,
              startAdornment: (
                <InputAdornment position="start" sx={{ ml: 1.5, mr: 0 }}>
                  <SearchIcon sx={{ fontSize: 20 }} />
                </InputAdornment>
              ),
            },
          }}
        />
      )}
    />
  );
};

export default BuscadorPasajero;

import { useState } from 'react';
import { Alert, Box, Button, Checkbox, FormControlLabel, Typography } from '@mui/material';
import DialogoBase from '../../../components/DialogoBase';

export const COLUMNAS_IMPRESION = [
  { grupo: 'Datos básicos', items: [['pasajero', 'Pasajero'], ['dni', 'DNI'], ['nacimiento', 'Fecha de nacimiento'], ['institucion', 'Institución'], ['email', 'Email']] },
  { grupo: 'Documentación', items: [['pasaporte', 'Pasaporte'], ['eta', 'ETA'], ['autorizacion', 'Autorización'], ['asistencia', 'Asistencia']] },
  { grupo: 'Contacto y salud', items: [['contacto', 'Contacto (padres)'], ['salud', 'Alergias y dieta']] },
  { grupo: 'Pagos', items: [['cuotas', 'Cuotas']] },
] as const;

const POR_DEFECTO = new Set(['pasajero', 'dni', 'institucion', 'pasaporte']);

/** V12 */
const DialogoImprimirViaje = ({ open, onClose, idViaje }: { open: boolean; onClose: () => void; idViaje: number }) => {
  const [vuelos, setVuelos] = useState(true);
  const [columnas, setColumnas] = useState<Set<string>>(POR_DEFECTO);

  const alternar = (c: string) =>
    setColumnas((s) => {
      const n = new Set(s);
      if (n.has(c)) n.delete(c);
      else n.add(c);
      return n;
    });

  const imprimir = () => {
    const q = new URLSearchParams({ columnas: [...columnas].join(','), vuelos: vuelos ? '1' : '0' });
    window.open(`/imprimir/viaje/${idViaje}?${q.toString()}`, '_blank');
    onClose();
  };

  return (
    <DialogoBase
      open={open}
      onClose={onClose}
      width={600}
      title="Imprimir pasajeros del viaje"
      actions={
        <>
          <Button variant="outlined" onClick={onClose}>Cancelar</Button>
          <Button variant="contained" onClick={imprimir}>Imprimir</Button>
        </>
      }
    >
      <FormControlLabel control={<Checkbox checked={vuelos} onChange={(e) => setVuelos(e.target.checked)} />} label="Incluir los vuelos del grupo" />
      <Typography sx={{ fontSize: 14, fontWeight: 600 }}>Columnas de la lista</Typography>
      <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' } }}>
        {COLUMNAS_IMPRESION.map((g) => (
          <Box key={g.grupo}>
            <Typography sx={{ fontSize: 12, fontWeight: 600, color: 'text.disabled', textTransform: 'uppercase', letterSpacing: '0.05em', mb: 0.5 }}>{g.grupo}</Typography>
            {g.items.map(([k, l]) => (
              <FormControlLabel
                key={k}
                sx={{ display: 'flex' }}
                control={<Checkbox size="small" checked={k === 'pasajero' || columnas.has(k)} disabled={k === 'pasajero'} onChange={() => alternar(k)} />}
                label={l}
              />
            ))}
          </Box>
        ))}
      </Box>
      <Alert severity="info">Hoja A4 horizontal. Si elegís muchas columnas, la letra se achica para que entren.</Alert>
    </DialogoBase>
  );
};

export default DialogoImprimirViaje;

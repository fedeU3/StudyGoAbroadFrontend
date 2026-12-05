import { useEffect, useState } from 'react';
import { Box, Button, Card, IconButton, MenuItem, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TextField, Typography } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import FlightOutlinedIcon from '@mui/icons-material/FlightOutlined';
import { DatePicker } from '@mui/x-date-pickers';
import dayjs from 'dayjs';
import { useSearchParams } from 'react-router';
import EncabezadoPagina from '../../components/EncabezadoPagina';
import Segmentado from '../../components/Segmentado';
import Paginacion from '../../components/Paginacion';
import AvisoSoloLectura from '../../components/AvisoSoloLectura';
import { ChipTipoVuelo } from '../../components/Chips';
import { ChipReserva } from '../../components/Vuelos';
import { EstadoError, EstadoVacio, FilasSkeleton } from '../../components/Estados';
import DialogoVuelo from './DialogoVuelo';
import { useVuelos } from '../../lib/hooks/useVuelos';
import { useAeropuertos } from '../../lib/hooks/useCatalogos';
import { useDebounce } from '../../lib/hooks/useDebounce';
import { useAuthContext } from '../../lib/hooks/contextHooks/useAuthContext';
import { IVueloResponse } from '../../lib/responses/vuelos';
import { formatFechaHora, plural } from '../../lib/utils/format';
import { IAeropuertoResponse } from '../../lib/responses/catalogos';
import { codigoIATA, etiquetaAeropuerto, nombreAeropuerto } from '../../lib/utils/viajes';

const Aeropuerto = ({ aeropuerto }: { aeropuerto?: IAeropuertoResponse }) => (
  <Box>
    <Typography sx={{ fontSize: 14, fontWeight: 600 }}>{codigoIATA(aeropuerto)}</Typography>
    <Typography sx={{ fontSize: 12, color: 'text.secondary' }}>{nombreAeropuerto(aeropuerto)}</Typography>
  </Box>
);

/** F1 */
const Vuelos = () => {
  const { isEditor } = useAuthContext();
  const [params, setParams] = useSearchParams();
  const [periodo, setPeriodo] = useState<'proximos' | 'todos'>('proximos');
  const [numero, setNumero] = useState('');
  const [aerolinea, setAerolinea] = useState('');
  const [idAeropuerto, setIdAeropuerto] = useState('');
  const [desde, setDesde] = useState('');
  const [hasta, setHasta] = useState('');
  const [page, setPage] = useState(1);
  const [dialogo, setDialogo] = useState<IVueloResponse | null | undefined>(undefined);
  const numeroD = useDebounce(numero.trim());
  const aerolineaD = useDebounce(aerolinea.trim());
  const { aeropuertos } = useAeropuertos();
  const { vuelos, total, isLoading, error, refetch } = useVuelos({
    numeroVuelo: numeroD || undefined,
    aerolinea: aerolineaD || undefined,
    idAeropuerto: idAeropuerto ? Number(idAeropuerto) : undefined,
    desde: desde || (periodo === 'proximos' ? dayjs().format('YYYY-MM-DD') : undefined),
    hasta: hasta || undefined,
    page,
    limit: 20,
  });

  // Acceso rápido "Nuevo vuelo" desde Inicio
  useEffect(() => {
    if (params.get('nuevo') === '1' && isEditor) {
      setDialogo(null);
      setParams({}, { replace: true });
    }
  }, [params, setParams, isEditor]);

  const filtro = <T,>(setter: (v: T) => void) => (v: T) => {
    setter(v);
    setPage(1);
  };

  return (
    <>
      <EncabezadoPagina
        title="Vuelos"
        subtitle={isLoading ? 'Cargando vuelos…' : `${plural(total, 'vuelo')}${periodo === 'proximos' ? ' desde hoy' : ''}`}
        acciones={isEditor && <Button variant="contained" startIcon={<AddIcon />} onClick={() => setDialogo(null)}>Nuevo vuelo</Button>}
      />
      <AvisoSoloLectura />
      <Card sx={{ p: '20px 16px 16px', display: 'flex', flexDirection: 'column', gap: 1.5 }}>
        <Segmentado
          opciones={[{ value: 'proximos', label: 'Próximos' }, { value: 'todos', label: 'Todos' }]}
          value={periodo}
          onChange={filtro(setPeriodo)}
        />
        <Box sx={{ display: 'grid', gap: 1.5, gridTemplateColumns: { xs: '1fr', md: 'repeat(5, 1fr)' } }}>
          <TextField label="Número de vuelo" placeholder="Ej.: AR1132" value={numero} onChange={(e) => filtro(setNumero)(e.target.value)} />
          <TextField label="Aerolínea" placeholder="Ej.: LATAM" value={aerolinea} onChange={(e) => filtro(setAerolinea)(e.target.value)} />
          <TextField select label="Aeropuerto" value={idAeropuerto} onChange={(e) => filtro(setIdAeropuerto)(e.target.value)} slotProps={{ inputLabel: { shrink: true }, select: { displayEmpty: true } }}>
            <MenuItem value="">Todos</MenuItem>
            {aeropuertos.map((a) => <MenuItem key={a.idAeropuerto} value={String(a.idAeropuerto)}>{etiquetaAeropuerto(a)}</MenuItem>)}
          </TextField>
          <DatePicker label="Desde" format="DD/MM/YYYY" value={desde ? dayjs(desde) : null}
            onChange={(d) => filtro(setDesde)(d && d.isValid() ? d.format('YYYY-MM-DD') : '')}
            slotProps={{ textField: { InputLabelProps: { shrink: true } }, field: { clearable: true } }} />
          <DatePicker label="Hasta" format="DD/MM/YYYY" value={hasta ? dayjs(hasta) : null}
            onChange={(d) => filtro(setHasta)(d && d.isValid() ? d.format('YYYY-MM-DD') : '')}
            slotProps={{ textField: { InputLabelProps: { shrink: true } }, field: { clearable: true } }} />
        </Box>
      </Card>

      {error ? (
        <EstadoError titulo="No pudimos cargar los vuelos" onRetry={() => refetch()} />
      ) : (
        <Card sx={{ overflow: 'hidden' }}>
          {isLoading ? (
            <FilasSkeleton columnas={7} avatar={false} />
          ) : vuelos.length === 0 ? (
            <EstadoVacio icono={<FlightOutlinedIcon sx={{ fontSize: 28 }} />} titulo="No hay vuelos para mostrar" texto="Probá cambiando los filtros." />
          ) : (
            <>
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Vuelo</TableCell>
                      <TableCell>Aerolínea</TableCell>
                      <TableCell>Tipo</TableCell>
                      <TableCell>Origen</TableCell>
                      <TableCell>Destino</TableCell>
                      <TableCell>Fecha y hora</TableCell>
                      <TableCell>Misma reserva</TableCell>
                      {isEditor && <TableCell />}
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {vuelos.map((v) => (
                      <TableRow key={v.idVuelo} hover>
                        <TableCell sx={{ fontWeight: 700, color: 'primary.main !important' }}>{v.numeroVuelo}</TableCell>
                        <TableCell>{v.aerolinea}</TableCell>
                        <TableCell><ChipTipoVuelo tipo={v.tipoVuelo} /></TableCell>
                        <TableCell><Aeropuerto aeropuerto={v.aeropuertoOrigen} /></TableCell>
                        <TableCell><Aeropuerto aeropuerto={v.aeropuertoDestino} /></TableCell>
                        <TableCell sx={{ whiteSpace: 'nowrap' }}>{formatFechaHora(v.fecha)}</TableCell>
                        <TableCell><ChipReserva misma={v.mismaReserva} /></TableCell>
                        {isEditor && (
                          <TableCell align="right">
                            <IconButton size="small" onClick={() => setDialogo(v)} aria-label="Editar"><EditOutlinedIcon fontSize="small" /></IconButton>
                          </TableCell>
                        )}
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
              <Paginacion total={total} page={page} limit={20} onPage={setPage} />
            </>
          )}
        </Card>
      )}
      <DialogoVuelo open={dialogo !== undefined} onClose={() => setDialogo(undefined)} vuelo={dialogo} />
    </>
  );
};

export default Vuelos;

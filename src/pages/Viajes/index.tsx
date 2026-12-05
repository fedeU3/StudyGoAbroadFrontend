import { useState } from 'react';
import {
  Box,
  Button,
  Card,
  Chip,
  MenuItem,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import LuggageOutlinedIcon from '@mui/icons-material/LuggageOutlined';
import dayjs from 'dayjs';
import { useNavigate } from 'react-router';
import EncabezadoPagina from '../../components/EncabezadoPagina';
import Segmentado from '../../components/Segmentado';
import Paginacion from '../../components/Paginacion';
import AvisoSoloLectura from '../../components/AvisoSoloLectura';
import { EstadoError, EstadoVacio, FilasSkeleton } from '../../components/Estados';
import { useViajes } from '../../lib/hooks/useViajes';
import { useProgramas } from '../../lib/hooks/useProgramas';
import { useAuthContext } from '../../lib/hooks/contextHooks/useAuthContext';
import { ROUTES, rutaViaje } from '../../lib/constants/routes';
import { formatFecha, plural } from '../../lib/utils/format';
import { esTentativa, fechaRegreso } from '../../lib/utils/viajes';
import { colorTokens } from '../../theme';

type Periodo = 'proximos' | 'anteriores' | 'todos';

/** V5 */
const Viajes = () => {
  const navigate = useNavigate();
  const { isEditor } = useAuthContext();
  const [periodo, setPeriodo] = useState<Periodo>('proximos');
  const [idPrograma, setIdPrograma] = useState('');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const hoy = dayjs().format('YYYY-MM-DD');
  const { viajes, total, isLoading, error, refetch } = useViajes({
    idPrograma: idPrograma ? Number(idPrograma) : undefined,
    desde: periodo === 'proximos' ? hoy : undefined,
    hasta: periodo === 'anteriores' ? dayjs().subtract(1, 'day').format('YYYY-MM-DD') : undefined,
    page,
    limit,
  });
  const { programas } = useProgramas({ incluirBajas: true });

  return (
    <>
      <EncabezadoPagina
        title="Viajes"
        subtitle="Cada viaje es un grupo de pasajeros que hace un programa en una fecha."
        acciones={
          isEditor && (
            <Button variant="contained" startIcon={<AddIcon />} onClick={() => navigate(ROUTES.viajeNuevo.path)}>
              Nuevo viaje
            </Button>
          )
        }
      />
      <AvisoSoloLectura />
      <Card sx={{ p: '20px 16px 16px' }}>
        <Stack direction={{ xs: 'column', md: 'row' }} gap={2} alignItems={{ md: 'center' }}>
          <TextField
            select
            label="Programa"
            value={idPrograma}
            onChange={(e) => {
              setIdPrograma(e.target.value);
              setPage(1);
            }}
            sx={{ maxWidth: { md: 360 } }}
            slotProps={{ inputLabel: { shrink: true }, select: { displayEmpty: true } }}
          >
            <MenuItem value="">Todos</MenuItem>
            {programas.map((p) => (
              <MenuItem key={p.idPrograma} value={String(p.idPrograma)}>{p.nombrePrograma}</MenuItem>
            ))}
          </TextField>
          <Segmentado
            opciones={[
              { value: 'proximos', label: 'Próximos' },
              { value: 'anteriores', label: 'Anteriores' },
              { value: 'todos', label: 'Todos' },
            ]}
            value={periodo}
            onChange={(v) => {
              setPeriodo(v);
              setPage(1);
            }}
          />
        </Stack>
      </Card>

      {error ? (
        <EstadoError titulo="No pudimos cargar los viajes" onRetry={() => refetch()} />
      ) : (
        <Card sx={{ overflow: 'hidden' }}>
          {isLoading ? (
            <FilasSkeleton columnas={6} avatar={false} />
          ) : viajes.length === 0 ? (
            <EstadoVacio
              icono={<LuggageOutlinedIcon sx={{ fontSize: 28 }} />}
              titulo="No hay viajes para mostrar"
              texto={periodo === 'proximos' ? 'No hay viajes con salida desde hoy. Probá con “Todos”.' : 'Probá cambiando los filtros.'}
            />
          ) : (
            <>
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Viaje</TableCell>
                      <TableCell>Salida</TableCell>
                      <TableCell>Regreso</TableCell>
                      <TableCell>Vuelo internacional</TableCell>
                      <TableCell>Pasajeros</TableCell>
                      <TableCell />
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {viajes.map((v) => {
                      const tentativa = esTentativa(v);
                      const regreso = fechaRegreso(v);
                      const prog = v.programa;
                      return (
                        <TableRow key={v.idViaje} hover sx={{ cursor: 'pointer' }} onClick={() => navigate(rutaViaje(v.idViaje))}>
                          <TableCell sx={{ minWidth: 220 }}>
                            <Typography sx={{ fontSize: 14, fontWeight: 600 }}>{prog?.nombrePrograma}</Typography>
                            <Typography sx={{ fontSize: 12, color: 'text.secondary', mt: 0.25 }}>
                              {[prog?.tipoPrograma?.tipoPrograma, prog?.paisDestino?.pais].filter(Boolean).join(' · ')}
                            </Typography>
                          </TableCell>
                          <TableCell sx={{ whiteSpace: 'nowrap' }}>
                            {formatFecha(v.fechaSalida)}
                            {tentativa && (
                              <Typography component="span" sx={{ fontSize: 12, color: colorTokens.warning.dark, ml: 0.5 }}>
                                (tentativa)
                              </Typography>
                            )}
                          </TableCell>
                          <TableCell sx={{ whiteSpace: 'nowrap', color: regreso ? undefined : `${colorTokens.text.muted} !important` }}>
                            {regreso ? formatFecha(regreso) : 'A definir'}
                          </TableCell>
                          <TableCell>
                            {v.vueloInternacionalIda || v.vueloInternacionalVuelta ? (
                              <Box sx={{ fontSize: 13 }}>
                                <div>Ida <b>{v.vueloInternacionalIda?.numeroVuelo ?? '—'}</b></div>
                                <div>Vuelta <b>{v.vueloInternacionalVuelta?.numeroVuelo ?? '—'}</b></div>
                              </Box>
                            ) : (
                              <Chip color="warning" label="Vuelos pendientes" />
                            )}
                          </TableCell>
                          <TableCell>
                            <Chip color={v.cantidadPasajeros ? 'primary' : 'default'} label={plural(v.cantidadPasajeros, 'pasajero')} />
                          </TableCell>
                          <TableCell align="right">
                            <ChevronRightIcon sx={{ color: colorTokens.text.muted }} />
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </TableContainer>
              <Paginacion total={total} page={page} limit={limit} onPage={setPage} onLimit={(l) => { setLimit(l); setPage(1); }} />
            </>
          )}
        </Card>
      )}
    </>
  );
};

export default Viajes;

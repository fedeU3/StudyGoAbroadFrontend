import { useState } from 'react';
import { Box, Button, Card, Chip, Stack, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Typography } from '@mui/material';
import SchoolOutlinedIcon from '@mui/icons-material/SchoolOutlined';
import AddIcon from '@mui/icons-material/Add';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import { useNavigate, useParams } from 'react-router';
import EncabezadoPagina from '../../components/EncabezadoPagina';
import Tarjeta from '../../components/Tarjeta';
import Dato, { GrillaDatos } from '../../components/Dato';
import AvisoSoloLectura from '../../components/AvisoSoloLectura';
import DialogoConfirmar from '../../components/DialogoConfirmar';
import { CargandoDetalle, EstadoError } from '../../components/Estados';
import DialogoPrograma from './DialogoPrograma';
import { useEditarPrograma, usePrograma, useViajesPrograma } from '../../lib/hooks/useProgramas';
import { useAuthContext } from '../../lib/hooks/contextHooks/useAuthContext';
import { useViewContext } from '../../lib/hooks/contextHooks/useViewContext';
import { ROUTES, rutaViaje } from '../../lib/constants/routes';
import { formatFecha, formatMonto, plural } from '../../lib/utils/format';
import { esTentativa, fechaRegreso } from '../../lib/utils/viajes';
import { mensajeDeError } from '../../lib/utils/errors';
import { colorTokens } from '../../theme';

/** G2 */
const DetallePrograma = () => {
  const { id } = useParams();
  const idPrograma = Number(id);
  const navigate = useNavigate();
  const { isEditor } = useAuthContext();
  const { notification } = useViewContext();
  const { programa, isLoading, error, refetch } = usePrograma(idPrograma);
  const { viajes } = useViajesPrograma(idPrograma);
  const editar = useEditarPrograma();
  const [editando, setEditando] = useState(false);
  const [baja, setBaja] = useState(false);

  if (isLoading) return <CargandoDetalle />;
  if (error || !programa) return <EstadoError titulo="No pudimos cargar el programa" onRetry={() => refetch()} />;

  const cambiarEstado = (estado: 'A' | 'B') =>
    editar.mutate(
      { id: idPrograma, data: { estado } },
      {
        onSuccess: () => {
          notification.show({ content: estado === 'B' ? 'Programa dado de baja' : 'Programa activo de nuevo', severity: 'success' });
          setBaja(false);
        },
        onError: (e) => notification.show({ content: mensajeDeError(e), severity: 'error' }),
      },
    );

  return (
    <>
      <EncabezadoPagina migas={[{ label: 'Programas', to: ROUTES.programas.path }, { label: programa.nombrePrograma }]} />
      <AvisoSoloLectura />
      <Card sx={{ p: 3, display: 'flex', flexDirection: 'column', gap: 3 }}>
        <Stack direction={{ xs: 'column', md: 'row' }} alignItems={{ md: 'center' }} gap={2.5}>
          <Box sx={{ width: 56, height: 56, borderRadius: '12px', bgcolor: colorTokens.primary.light, display: 'grid', placeItems: 'center', flexShrink: 0 }}>
            <SchoolOutlinedIcon sx={{ color: 'primary.main', fontSize: 28 }} />
          </Box>
          <Box flex={1}>
            <Typography variant="h2" component="h1">{programa.nombrePrograma}</Typography>
            <Stack direction="row" gap={1} sx={{ mt: 1 }}>
              {programa.estado === 'A' ? <Chip color="success" label="Activo" /> : <Chip color="error" label="Dado de baja" />}
              {programa.tipoPrograma && <Chip color="primary" label={programa.tipoPrograma.tipoPrograma} />}
            </Stack>
          </Box>
          {isEditor && (
            <Stack direction="row" gap={1.5}>
              {programa.estado === 'A' ? (
                <Button color="error" onClick={() => setBaja(true)}>Dar de baja</Button>
              ) : (
                <Button onClick={() => cambiarEstado('A')}>Reactivar</Button>
              )}
              <Button variant="contained" onClick={() => setEditando(true)}>Editar</Button>
            </Stack>
          )}
        </Stack>
        <GrillaDatos columnas={5}>
          <Dato label="Destino">{programa.paisDestino?.pais}</Dato>
          <Dato label="Excursión">{programa.paisExcursion?.pais}</Dato>
          <Dato label="Duración">{programa.duracionPrograma} días</Dato>
          <Dato label="Total del programa">{formatMonto(programa.montoTotalViaje)}</Dato>
          <Dato label="Institución receptora">{programa.institucionReceptora}</Dato>
        </GrillaDatos>
      </Card>

      <Tarjeta
        title="Viajes del programa"
        extra={<Chip color="primary" label={viajes.length} />}
        acciones={isEditor && programa.estado === 'A' && (
          <Button variant="contained" startIcon={<AddIcon />} onClick={() => navigate(ROUTES.viajeNuevo.path)}>Nuevo viaje</Button>
        )}
        padding={0}
        sx={{ '& > :first-of-type': { p: '20px 24px 0' }, overflow: 'hidden' }}
      >
        {viajes.length === 0 ? (
          <Typography sx={{ px: 3, pb: 3, fontSize: 14, color: 'text.secondary' }}>Este programa todavía no tiene viajes.</Typography>
        ) : (
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Salida</TableCell>
                  <TableCell>Regreso</TableCell>
                  <TableCell>Vuelo internacional</TableCell>
                  <TableCell>Pasajeros</TableCell>
                  <TableCell />
                </TableRow>
              </TableHead>
              <TableBody>
                {viajes.map((v) => {
                  const regreso = fechaRegreso(v);
                  return (
                    <TableRow key={v.idViaje} hover sx={{ cursor: 'pointer' }} onClick={() => navigate(rutaViaje(v.idViaje))}>
                      <TableCell>
                        {formatFecha(v.fechaSalida)}
                        {esTentativa(v) && <Typography component="span" sx={{ fontSize: 12, color: colorTokens.warning.dark, ml: 0.5 }}>(tentativa)</Typography>}
                      </TableCell>
                      <TableCell>{regreso ? formatFecha(regreso) : 'A definir'}</TableCell>
                      <TableCell sx={{ fontSize: 13 }}>
                        {v.vueloInternacionalIda || v.vueloInternacionalVuelta
                          ? `Ida ${v.vueloInternacionalIda?.numeroVuelo ?? '—'} / Vuelta ${v.vueloInternacionalVuelta?.numeroVuelo ?? '—'}`
                          : <Chip color="warning" label="Vuelos pendientes" />}
                      </TableCell>
                      <TableCell><Chip color="primary" label={plural(v.cantidadPasajeros, 'pasajero')} /></TableCell>
                      <TableCell align="right"><ChevronRightIcon sx={{ color: colorTokens.text.muted }} /></TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Tarjeta>

      <DialogoPrograma open={editando} onClose={() => setEditando(false)} programa={programa} />
      <DialogoConfirmar
        open={baja}
        onClose={() => setBaja(false)}
        title={`¿Dar de baja ${programa.nombrePrograma}?`}
        texto="Va a dejar de aparecer en los listados y no se va a poder elegir para nuevos viajes. Sus viajes se conservan."
        nota="Para volver a encontrarlo, activá “Mostrar dados de baja” en Programas."
        confirmar="Dar de baja"
        loading={editar.isPending}
        onConfirm={() => cambiarEstado('B')}
      />
    </>
  );
};

export default DetallePrograma;

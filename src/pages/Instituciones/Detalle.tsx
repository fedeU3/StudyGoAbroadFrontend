import { useState } from 'react';
import { Box, Button, Card, Chip, Divider, Link, Stack, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Typography } from '@mui/material';
import AccountBalanceOutlinedIcon from '@mui/icons-material/AccountBalanceOutlined';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import { useNavigate, useParams } from 'react-router';
import EncabezadoPagina from '../../components/EncabezadoPagina';
import CeldaPersona from '../../components/CeldaPersona';
import AvisoSoloLectura from '../../components/AvisoSoloLectura';
import Dato, { GrillaDatos } from '../../components/Dato';
import { CargandoDetalle, EstadoError, EstadoVacio } from '../../components/Estados';
import DialogoInstitucion from './DialogoInstitucion';
import { useInstitucion, usePasajerosInstitucion } from '../../lib/hooks/useInstituciones';
import { useAuthContext } from '../../lib/hooks/contextHooks/useAuthContext';
import { ROUTES, rutaPasajero } from '../../lib/constants/routes';
import { formatDni } from '../../lib/utils/format';
import { colorTokens } from '../../theme';

/** I2 */
const DetalleInstitucion = () => {
  const { id } = useParams();
  const idInstitucion = Number(id);
  const navigate = useNavigate();
  const { isEditor } = useAuthContext();
  const { institucion, isLoading, error, refetch } = useInstitucion(idInstitucion);
  const { pasajeros, isLoading: cargandoPasajeros } = usePasajerosInstitucion(idInstitucion);
  const [editando, setEditando] = useState(false);

  if (isLoading) return <CargandoDetalle />;
  if (error || !institucion) return <EstadoError titulo="No pudimos cargar la institución" onRetry={() => refetch()} />;

  return (
    <>
      <EncabezadoPagina migas={[{ label: 'Instituciones', to: ROUTES.instituciones.path }, { label: institucion.institucion }]} />
      <AvisoSoloLectura />
      <Card sx={{ p: 3 }}>
        <Stack direction={{ xs: 'column', md: 'row' }} alignItems={{ md: 'center' }} gap={2.5}>
          <Box sx={{ width: 56, height: 56, borderRadius: '12px', bgcolor: colorTokens.primary.light, display: 'grid', placeItems: 'center', flexShrink: 0 }}>
            <AccountBalanceOutlinedIcon sx={{ color: 'primary.main', fontSize: 28 }} />
          </Box>
          <Box flex={1}>
            <Typography variant="h2" component="h1">{institucion.institucion}</Typography>
            <Typography sx={{ fontSize: 14, color: 'text.secondary', mt: 1 }}>
              {[institucion.ciudad?.ciudad, institucion.provincia?.provincia, institucion.pais?.pais].filter(Boolean).join(' · ')}
            </Typography>
          </Box>
          {isEditor && <Button variant="contained" onClick={() => setEditando(true)}>Editar</Button>}
        </Stack>
        <Divider sx={{ my: 3 }} />
        <GrillaDatos columnas={4}>
          <Dato label="CUIT">{institucion.cuit}</Dato>
          <Dato label="Persona de contacto">{institucion.personaContacto}</Dato>
          <Dato label="Dirección">{institucion.direccion}</Dato>
          <Dato label="Email">
            {institucion.email && <Link href={`mailto:${institucion.email}`}>{institucion.email}</Link>}
          </Dato>
          <Dato label="Teléfono">
            {institucion.telefono && <Link href={`tel:${institucion.telefono.replace(/[^\d+]/g, '')}`}>{institucion.telefono}</Link>}
          </Dato>
        </GrillaDatos>
      </Card>

      <Card sx={{ overflow: 'hidden' }}>
        <Stack direction="row" alignItems="center" gap={1.25} sx={{ p: '20px 24px 16px' }}>
          <Typography variant="h4" component="h2">Pasajeros de la institución</Typography>
          <Chip color="primary" label={pasajeros.length} />
        </Stack>
        {!cargandoPasajeros && pasajeros.length === 0 ? (
          <EstadoVacio titulo="No hay pasajeros de esta institución" />
        ) : (
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Pasajero</TableCell>
                  <TableCell>DNI</TableCell>
                  <TableCell>N° de factura</TableCell>
                  <TableCell>Pasaporte</TableCell>
                  <TableCell />
                </TableRow>
              </TableHead>
              <TableBody>
                {pasajeros.map((p) => (
                  <TableRow key={p.idPasajero} hover sx={{ cursor: 'pointer' }} onClick={() => navigate(rutaPasajero(p.idPasajero))}>
                    <TableCell><CeldaPersona nombres={p.nombres} apellido={p.apellido} sub={p.email} /></TableCell>
                    <TableCell>{formatDni(p.dni)}</TableCell>
                    <TableCell>{p.idFactura}</TableCell>
                    <TableCell>{p.idPasaporte ? <Chip color="success" label="Cargado" /> : <Chip label="Sin cargar" />}</TableCell>
                    <TableCell align="right"><ChevronRightIcon sx={{ color: colorTokens.text.muted }} /></TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Card>
      <DialogoInstitucion open={editando} onClose={() => setEditando(false)} institucion={institucion} />
    </>
  );
};

export default DetalleInstitucion;

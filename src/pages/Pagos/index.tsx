import { Box, Button, Card, Chip, Stack, Typography } from '@mui/material';
import PaymentsOutlinedIcon from '@mui/icons-material/PaymentsOutlined';
import { useNavigate, useSearchParams } from 'react-router';
import EncabezadoPagina from '../../components/EncabezadoPagina';
import BuscadorPasajero from '../../components/BuscadorPasajero';
import AvatarIniciales from '../../components/Avatar';
import AvisoSoloLectura from '../../components/AvisoSoloLectura';
import EstadoCuentaPasajero from '../../components/EstadoCuentaPasajero';
import { CargandoDetalle, EstadoVacio } from '../../components/Estados';
import { usePasajero } from '../../lib/hooks/usePasajeros';
import { useAuthContext } from '../../lib/hooks/contextHooks/useAuthContext';
import { rutaPasajero } from '../../lib/constants/routes';
import { formatDni, formatFecha } from '../../lib/utils/format';

/** K1 / K2 */
const Pagos = () => {
  const navigate = useNavigate();
  const { isEditor } = useAuthContext();
  const [params, setParams] = useSearchParams();
  const idPasajero = Number(params.get('pasajero')) || 0;
  const { pasajero, isLoading } = usePasajero(idPasajero);

  return (
    <>
      <EncabezadoPagina title="Pagos" subtitle="Buscá un pasajero para ver o registrar sus pagos." />
      <AvisoSoloLectura />
      <Card sx={{ p: 2.5 }}>
        <BuscadorPasajero
          value={null}
          onChange={(p) => p && setParams({ pasajero: String(p.idPasajero) }, { replace: true })}
        />
      </Card>

      {!idPasajero && (
        <Card>
          <EstadoVacio
            icono={<PaymentsOutlinedIcon sx={{ fontSize: 28 }} />}
            titulo="Elegí un pasajero"
            texto="Escribí el nombre, el apellido o el DNI para ver su estado de cuenta y registrar un pago."
          />
        </Card>
      )}
      {idPasajero > 0 && isLoading && <CargandoDetalle />}
      {pasajero && (
        <>
          <Card sx={{ p: '16px 20px' }}>
            <Stack direction={{ xs: 'column', sm: 'row' }} alignItems={{ sm: 'center' }} gap={2}>
              <AvatarIniciales nombres={pasajero.nombres} apellido={pasajero.apellido} size={48} />
              <Box flex={1}>
                <Stack direction="row" alignItems="center" gap={1} flexWrap="wrap">
                  <Typography sx={{ fontSize: 16, fontWeight: 600 }}>{pasajero.nombres} {pasajero.apellido}</Typography>
                  {pasajero.viajes.map((v) => (
                    <Chip key={v.idViaje} color="primary" label={`${v.programa?.nombrePrograma} · ${formatFecha(v.fechaSalida)}`} />
                  ))}
                </Stack>
                <Typography sx={{ fontSize: 13, color: 'text.secondary', mt: 0.5 }}>
                  DNI {formatDni(pasajero.dni)} · {pasajero.institucion?.institucion}
                </Typography>
              </Box>
              <Button variant="outlined" onClick={() => navigate(rutaPasajero(pasajero.idPasajero))}>Ver ficha del pasajero</Button>
            </Stack>
          </Card>
          <EstadoCuentaPasajero key={pasajero.idPasajero} pasajero={pasajero} viajes={pasajero.viajes} isEditor={isEditor} variante="pagos" />
        </>
      )}
    </>
  );
};

export default Pagos;

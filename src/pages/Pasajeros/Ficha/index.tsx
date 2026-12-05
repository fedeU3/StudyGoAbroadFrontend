import { useMemo, useState } from 'react';
import { Alert, Box, Button, Card, Chip, Paper, Stack, Tab, Tabs, Typography } from '@mui/material';
import PrintOutlinedIcon from '@mui/icons-material/PrintOutlined';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import { useNavigate, useParams, useSearchParams } from 'react-router';
import EncabezadoPagina from '../../../components/EncabezadoPagina';
import AvatarIniciales from '../../../components/Avatar';
import AvisoSoloLectura from '../../../components/AvisoSoloLectura';
import { CargandoDetalle, EstadoError } from '../../../components/Estados';
import { ChipMorosidad, estadoPasaporte } from '../../../components/Chips';
import EstadoCuentaPasajero from '../../../components/EstadoCuentaPasajero';
import DialogoQuitarDelViaje from '../../../components/dialogos/DialogoQuitarDelViaje';
import DialogoBajaPasajero from '../components/DialogoBajaPasajero';
import DialogoContacto from '../components/DialogoContacto';
import DialogoBajaContacto from '../components/DialogoBajaContacto';
import DialogoPasaporte, { ModoPasaporte } from '../components/DialogoPasaporte';
import DialogoAgregarAViaje from '../components/DialogoAgregarAViaje';
import TabDatos from './TabDatos';
import TabPasaporte from './TabPasaporte';
import TabViajes from './TabViajes';
import { usePasajero } from '../../../lib/hooks/usePasajeros';
import { useEstadoCuenta } from '../../../lib/hooks/useViajes';
import { useAuthContext } from '../../../lib/hooks/contextHooks/useAuthContext';
import { useEditarPasajero } from '../../../lib/hooks/usePasajeros';
import { useViewContext } from '../../../lib/hooks/contextHooks/useViewContext';
import { IContactoPasajeroResponse } from '../../../lib/responses/pasajeros';
import { ROUTES, rutaImprimirFicha, rutaPasajeroEditar } from '../../../lib/constants/routes';
import { formatDni } from '../../../lib/utils/format';
import { textoMorosidad } from '../../../lib/utils/viajes';
import { mensajeDeError } from '../../../lib/utils/errors';
import dayjs from 'dayjs';

const TABS = ['datos', 'pasaporte', 'viajes', 'pagos'] as const;
type TabFicha = (typeof TABS)[number];

/** Alerta de morosidad con el detalle de las cuotas vencidas */
const AlertaMorosidad = ({ idViaje, idPasajero, meses, rojo }: { idViaje: number; idPasajero: number; meses: number; rojo: boolean }) => {
  const { estadoCuenta } = useEstadoCuenta(idViaje, idPasajero);
  if (!estadoCuenta) return null;
  return <Alert severity={rojo ? 'error' : 'warning'}>{textoMorosidad(estadoCuenta.cuotas, meses)}</Alert>;
};

/** P4 a P13, P17 y M3 */
const FichaPasajero = () => {
  const { id } = useParams();
  const idPasajero = Number(id);
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const tab: TabFicha = TABS.includes(params.get('tab') as TabFicha) ? (params.get('tab') as TabFicha) : 'datos';
  const registrarInicial = params.get('registrar') === '1';
  const { isEditor } = useAuthContext();
  const { notification } = useViewContext();
  const { pasajero, isLoading, error, refetch } = usePasajero(idPasajero);
  const reactivar = useEditarPasajero();

  const [baja, setBaja] = useState(false);
  const [contacto, setContacto] = useState<IContactoPasajeroResponse | null | undefined>(undefined);
  const [bajaContacto, setBajaContacto] = useState<IContactoPasajeroResponse | null>(null);
  const [modoPasaporte, setModoPasaporte] = useState<ModoPasaporte | null>(null);
  const [agregarViaje, setAgregarViaje] = useState(false);
  const [quitar, setQuitar] = useState<number | null>(null);

  const cambiarTab = (t: TabFicha, extra: Record<string, string> = {}) => setParams({ tab: t, ...extra }, { replace: true });

  // Viaje a futuro más próximo: se usa para el aviso del pasaporte
  const limite = useMemo(() => {
    if (!pasajero) return null;
    const hoy = dayjs().format('YYYY-MM-DD');
    const futuros = pasajero.viajes
      .map((v) => ({ v, fin: v.vueloInternacionalVuelta?.fecha ?? v.vueloInternacionalIda?.fecha ?? v.fechaSalida }))
      .filter((x) => x.fin.slice(0, 10) >= hoy)
      .sort((a, b) => a.fin.localeCompare(b.fin));
    const prox = futuros[0];
    if (!prox) return null;
    const texto = prox.v.vueloInternacionalVuelta
      ? 'vuelo internacional de vuelta'
      : prox.v.vueloInternacionalIda
        ? 'vuelo internacional'
        : 'viaje que sale';
    return { fecha: prox.fin, texto };
  }, [pasajero]);

  if (isLoading) return <CargandoDetalle />;
  if (error || !pasajero) return <EstadoError titulo="No pudimos cargar el pasajero" onRetry={() => refetch()} />;

  const nombre = `${pasajero.nombres} ${pasajero.apellido}`;
  const viajeActual = pasajero.viajes[0];
  const pas = estadoPasaporte(pasajero.pasaporte?.fechaVencimiento, limite?.fecha);
  const inscripciones = pasajero.estadoCuenta?.inscripciones ?? [];
  const peor = [...inscripciones].sort((a, b) => b.mesesAdeudados - a.mesesAdeudados)[0];

  return (
    <>
      <EncabezadoPagina migas={[{ label: 'Pasajeros', to: ROUTES.pasajeros.path }, { label: nombre }]} title="" />
      <AvisoSoloLectura />

      <Card sx={{ p: 3 }}>
        <Stack direction={{ xs: 'column', md: 'row' }} alignItems={{ md: 'center' }} gap={2.5}>
          <AvatarIniciales nombres={pasajero.nombres} apellido={pasajero.apellido} size={64} />
          <Box flex={1} minWidth={0}>
            <Typography variant="h2" component="h1">{nombre}</Typography>
            <Stack direction="row" gap={1} flexWrap="wrap" sx={{ mt: 1 }}>
              {pasajero.estado === 'A' ? <Chip color="success" label="Activo" /> : <Chip color="error" label="Dado de baja" />}
              {viajeActual && <Chip color="primary" label={viajeActual.programa?.nombrePrograma} />}
              {!pasajero.pasaporte && <Chip label="Sin pasaporte" />}
              {pas.nivel === 'vencido' && <Chip color="error" label="Pasaporte vencido" />}
              {(pas.nivel === 'antes' || pas.nivel === 'pronto') && <Chip color="warning" label="Pasaporte por vencer" />}
              {pasajero.alertaMorosidad && pasajero.alertaMorosidad !== 'AL_DIA' && (
                <ChipMorosidad alerta={pasajero.alertaMorosidad} meses={pasajero.mesesAdeudados} />
              )}
            </Stack>
            <Typography sx={{ fontSize: 14, color: 'text.secondary', mt: 1 }}>
              DNI {formatDni(pasajero.dni)} · {pasajero.email} · {pasajero.institucion?.institucion}
            </Typography>
          </Box>
          <Stack direction="row" gap={1.5} flexWrap="wrap" sx={{ display: { xs: 'none', sm: 'flex' } }}>
            {isEditor && pasajero.estado === 'A' && (
              <Button color="error" onClick={() => setBaja(true)}>Dar de baja</Button>
            )}
            {isEditor && pasajero.estado === 'B' && (
              <Button
                onClick={() =>
                  reactivar.mutate(
                    { id: idPasajero, data: { estado: 'A' } },
                    {
                      onSuccess: () => notification.show({ content: `${nombre} está activo de nuevo`, severity: 'success' }),
                      onError: (e) => notification.show({ content: mensajeDeError(e), severity: 'error' }),
                    },
                  )
                }
              >
                Reactivar
              </Button>
            )}
            <Button variant="outlined" startIcon={<PrintOutlinedIcon />} onClick={() => window.open(rutaImprimirFicha(idPasajero), '_blank')}>
              Imprimir ficha
            </Button>
            {isEditor && (
              <Button variant="contained" startIcon={<EditOutlinedIcon />} onClick={() => navigate(rutaPasajeroEditar(idPasajero))}>
                Editar
              </Button>
            )}
          </Stack>
        </Stack>
      </Card>

      {peor && peor.alertaMorosidad !== 'AL_DIA' && (
        <AlertaMorosidad idViaje={peor.idViaje} idPasajero={idPasajero} meses={peor.mesesAdeudados} rojo={peor.alertaMorosidad === 'ROJO'} />
      )}

      <Tabs value={tab} onChange={(_, t) => cambiarTab(t)} variant="scrollable" allowScrollButtonsMobile>
        <Tab value="datos" label="Datos" />
        <Tab value="pasaporte" label="Pasaporte" />
        <Tab value="viajes" label={`Viajes (${pasajero.viajes.length})`} />
        <Tab value="pagos" label={`Pagos (${pasajero.pagos.length})`} />
      </Tabs>

      {tab === 'datos' && (
        <TabDatos
          pasajero={pasajero}
          isEditor={isEditor}
          onAgregarContacto={() => setContacto(null)}
          onEditarContacto={setContacto}
          onBajaContacto={setBajaContacto}
        />
      )}
      {tab === 'pasaporte' && <TabPasaporte pasajero={pasajero} isEditor={isEditor} onAccion={setModoPasaporte} limite={limite} />}
      {tab === 'viajes' && (
        <TabViajes pasajero={pasajero} isEditor={isEditor} onAgregar={() => setAgregarViaje(true)} onQuitar={setQuitar} />
      )}
      {tab === 'pagos' && (
        <EstadoCuentaPasajero
          pasajero={pasajero}
          viajes={pasajero.viajes}
          isEditor={isEditor}
          abrirRegistrar={registrarInicial && isEditor}
          onCerrarRegistrar={() => cambiarTab('pagos')}
        />
      )}

      {/* M3: barra de acciones fija en el celular */}
      {isEditor && (
        <Paper
          sx={{
            display: { xs: 'flex', sm: 'none' },
            position: 'fixed',
            left: 0,
            right: 0,
            bottom: 0,
            p: 1.5,
            gap: 1.5,
            borderRadius: 0,
            borderLeft: 0,
            borderRight: 0,
            borderBottom: 0,
            zIndex: (t) => t.zIndex.appBar,
          }}
        >
          <Button fullWidth variant="outlined" startIcon={<EditOutlinedIcon />} onClick={() => navigate(rutaPasajeroEditar(idPasajero))}>
            Editar
          </Button>
          <Button fullWidth variant="contained" onClick={() => cambiarTab('pagos', { registrar: '1' })}>
            Registrar pago
          </Button>
        </Paper>
      )}
      {isEditor && <Box sx={{ display: { xs: 'block', sm: 'none' }, height: 56 }} />}

      <DialogoBajaPasajero pasajero={baja ? pasajero : null} onClose={() => setBaja(false)} />
      <DialogoContacto
        open={contacto !== undefined}
        onClose={() => setContacto(undefined)}
        idPasajero={idPasajero}
        nombrePasajero={nombre}
        contacto={contacto}
      />
      <DialogoBajaContacto contacto={bajaContacto} nombrePasajero={nombre} onClose={() => setBajaContacto(null)} />
      <DialogoPasaporte modo={modoPasaporte} onClose={() => setModoPasaporte(null)} idPasajero={idPasajero} actual={pasajero.pasaporte} />
      <DialogoAgregarAViaje
        open={agregarViaje}
        onClose={() => setAgregarViaje(false)}
        pasajero={pasajero}
        idsViajesActuales={pasajero.viajes.map((v) => v.idViaje)}
      />
      <DialogoQuitarDelViaje
        datos={quitar ? { idViaje: quitar, idPasajero, nombre } : null}
        onClose={() => setQuitar(null)}
      />
    </>
  );
};

export default FichaPasajero;

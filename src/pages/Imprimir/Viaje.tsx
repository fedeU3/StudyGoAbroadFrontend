import { Box, Stack, Typography } from '@mui/material';
import dayjs from 'dayjs';
import { useParams, useSearchParams } from 'react-router';
import { BarraImpresion, Hoja, Membrete, Pie, TablaImpresa, TituloSeccion } from './comunes';
import { TRAMOS } from '../../components/Vuelos';
import { estadoPasaporte, textoMorosidad } from '../../components/Chips';
import { useViaje } from '../../lib/hooks/useViajes';
import { usePasajerosDetalle } from '../../lib/hooks/usePasajeros';
import { TIPOS_AUTORIZACION, TIPOS_CONTACTO } from '../../lib/constants/negocio';
import { formatDni, formatFecha, formatFechaHora, plural } from '../../lib/utils/format';
import { codigoIATA, esTentativa, fechaRegreso } from '../../lib/utils/viajes';
import { colorTokens } from '../../theme';

const hecho = (v: boolean) => (v ? 'Sí' : 'No');

/** V13: pasajeros del viaje, A4 horizontal */
const ImprimirViaje = () => {
  const { id } = useParams();
  const [params] = useSearchParams();
  const columnas = new Set(['pasajero', ...(params.get('columnas') ?? '').split(',').filter(Boolean)]);
  const conVuelos = params.get('vuelos') !== '0';
  const { viaje } = useViaje(Number(id));
  const pasajerosOrdenados = [...(viaje?.pasajeros ?? [])].sort((a, b) => a.apellido.localeCompare(b.apellido));
  const necesitaDetalle = ['nacimiento', 'eta', 'autorizacion', 'asistencia', 'contacto', 'salud'].some((c) => columnas.has(c));
  const detalles = usePasajerosDetalle(pasajerosOrdenados.map((p) => p.idPasajero), necesitaDetalle);
  const lista = !!viaje && (!necesitaDetalle || detalles.every(Boolean));

  if (!viaje) return <BarraImpresion lista={false} titulo="Pasajeros del viaje" />;
  const regreso = fechaRegreso(viaje);
  const limite = regreso ?? viaje.fechaSalida;

  const definicion: { k: string; titulo: string; valor: (i: number) => React.ReactNode }[] = [
    { k: 'pasajero', titulo: 'Pasajero', valor: (i) => `${pasajerosOrdenados[i].apellido}, ${pasajerosOrdenados[i].nombres}` },
    { k: 'dni', titulo: 'DNI', valor: (i) => formatDni(pasajerosOrdenados[i].dni) },
    { k: 'nacimiento', titulo: 'Nacimiento', valor: (i) => formatFecha(detalles[i]?.fechaNacimiento) },
    { k: 'institucion', titulo: 'Institución', valor: (i) => pasajerosOrdenados[i].institucion?.institucion ?? '—' },
    { k: 'email', titulo: 'Email', valor: (i) => pasajerosOrdenados[i].email },
    {
      k: 'pasaporte',
      titulo: 'Pasaporte',
      valor: (i) => {
        const p = pasajerosOrdenados[i].pasaporte;
        return p ? `${p.numeroPasaporte} · vence ${formatFecha(p.fechaVencimiento)}${estadoPasaporte(p.fechaVencimiento, limite).nivel === 'antes' ? ' (!)' : ''}` : 'Sin cargar';
      },
    },
    { k: 'eta', titulo: 'ETA', valor: (i) => (detalles[i] ? hecho(detalles[i]!.etaHecha) : '…') },
    {
      k: 'autorizacion',
      titulo: 'Autorización',
      valor: (i) => {
        const d = detalles[i];
        if (!d) return '…';
        const tipo = TIPOS_AUTORIZACION.find((t) => t.value === d.tipoAutorizacion)?.label;
        return `${hecho(d.autorizacionHecha)}${tipo ? ` · ${tipo}` : ''}`;
      },
    },
    { k: 'asistencia', titulo: 'Asistencia', valor: (i) => (detalles[i] ? `${hecho(detalles[i]!.asistenciaHecha)}${detalles[i]!.asistenciaViajero ? ` · ${detalles[i]!.asistenciaViajero}` : ''}` : '…') },
    {
      k: 'contacto',
      titulo: 'Contacto (padres)',
      valor: (i) =>
        detalles[i]?.contactos
          .filter((c) => c.estado === 'A')
          .map((c) => `${TIPOS_CONTACTO.find((t) => t.value === c.tipo)?.label}: ${c.nombres} ${c.apellido} ${c.celular}`)
          .map((t, j) => <div key={j}>{t}</div>) ?? '…',
    },
    { k: 'salud', titulo: 'Alergias y dieta', valor: (i) => [detalles[i]?.alergia, detalles[i]?.dieta].filter(Boolean).join(' · ') || '—' },
    { k: 'cuotas', titulo: 'Cuotas', valor: (i) => textoMorosidad(pasajerosOrdenados[i].alertaMorosidad, pasajerosOrdenados[i].mesesAdeudados) },
  ];
  const visibles = definicion.filter((d) => columnas.has(d.k));
  const ahora = dayjs();

  return (
    <>
      <BarraImpresion lista={lista} titulo={`Pasajeros · ${viaje.programa?.nombrePrograma}`} />
      <Hoja horizontal>
        <Membrete>
          <Typography sx={{ fontSize: '13px !important', fontWeight: 700, letterSpacing: '0.06em' }}>PASAJEROS DEL VIAJE</Typography>
          <Typography sx={{ fontWeight: 600, mt: 0.5 }}>{viaje.programa?.nombrePrograma}</Typography>
          <Typography sx={{ color: `${colorTokens.text.secondary} !important`, mt: 0.25 }}>
            Salida {formatFecha(viaje.fechaSalida)}{esTentativa(viaje) ? ' (tentativa)' : ''} · Regreso {regreso ? formatFecha(regreso) : 'a definir'} · {plural(pasajerosOrdenados.length, 'pasajero')}
          </Typography>
          <Typography sx={{ color: `${colorTokens.text.secondary} !important` }}>
            Emitida el {ahora.format('DD/MM/YYYY')} a las {ahora.format('HH:mm')}
          </Typography>
        </Membrete>
        {conVuelos && (
          <Box>
            <TituloSeccion>Vuelos del grupo</TituloSeccion>
            <TablaImpresa
              columnas={['Tramo', 'Número', 'Aerolínea', 'Ruta', 'Fecha y hora', 'Misma reserva']}
              filas={TRAMOS.filter((t) => viaje[t.key]).map((t) => {
                const v = viaje[t.key]!;
                return [
                  t.label,
                  <b key="n">{v.numeroVuelo}</b>,
                  v.aerolinea,
                  `${codigoIATA(v.aeropuertoOrigen)} → ${codigoIATA(v.aeropuertoDestino)}`,
                  formatFechaHora(v.fecha),
                  v.mismaReserva ? 'Sí' : 'No',
                ];
              })}
            />
            {viaje.alojamientoEntreVuelos && (
              <Typography sx={{ mt: 0.75 }}>
                <b>Alojamiento entre vuelos:</b> {viaje.alojamientoEntreVuelos}
              </Typography>
            )}
          </Box>
        )}
        <Box sx={{ fontSize: visibles.length > 7 ? 8 : 9 }}>
          <TituloSeccion>Pasajeros ({pasajerosOrdenados.length})</TituloSeccion>
          <TablaImpresa
            columnas={['#', ...visibles.map((v) => v.titulo)]}
            filas={pasajerosOrdenados.map((_, i) => [i + 1, ...visibles.map((v) => v.valor(i))])}
          />
        </Box>
        <Stack sx={{ mt: 'auto' }}>
          <Pie>(!) El pasaporte vence antes de la vuelta del viaje.</Pie>
        </Stack>
      </Hoja>
    </>
  );
};

export default ImprimirViaje;

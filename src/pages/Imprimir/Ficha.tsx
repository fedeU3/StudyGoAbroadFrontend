import { Box, Stack, Typography } from '@mui/material';
import dayjs from 'dayjs';
import { useParams } from 'react-router';
import { BarraImpresion, Caja, ChipImpreso, Hoja, Membrete, ParDato, Pie, TablaImpresa, TituloSeccion } from './comunes';
import { usePasajero } from '../../lib/hooks/usePasajeros';
import { useEstadoCuenta } from '../../lib/hooks/useViajes';
import { usePagosPasajero } from '../../lib/hooks/usePagos';
import { TIPOS_AUTORIZACION, TIPOS_CONTACTO, MEDIOS_DE_PAGO, NOMBRE_MONEDA, SIMBOLO_MONEDA } from '../../lib/constants/negocio';
import { edad, formatDni, formatFecha, formatMonto, plural } from '../../lib/utils/format';
import { esTentativa, fechaRegreso } from '../../lib/utils/viajes';
import { textoMorosidad } from '../../components/Chips';
import { colorTokens } from '../../theme';

const ESTADO_CUOTA: Record<string, string> = { PAGADA: 'Pagada', PARCIAL: 'Parcial', PENDIENTE: 'Pendiente', VENCIDA: 'Vencida' };
const sino = (v: boolean) => (v ? 'Hecha' : 'Pendiente');

/** P19: ficha del alumno para imprimir */
const ImprimirFicha = () => {
  const { id } = useParams();
  const idPasajero = Number(id);
  const { pasajero } = usePasajero(idPasajero);
  const viaje = pasajero?.viajes[0];
  const { estadoCuenta } = useEstadoCuenta(viaje?.idViaje, idPasajero);
  const { pagos } = usePagosPasajero(idPasajero);
  const lista = !!pasajero && (!viaje || !!estadoCuenta);
  const ahora = dayjs();

  if (!pasajero) return <BarraImpresion lista={false} titulo="Ficha del alumno" />;
  const nombre = `${pasajero.nombres} ${pasajero.apellido}`;
  const moroso = pasajero.alertaMorosidad && pasajero.alertaMorosidad !== 'AL_DIA';
  const pagosViaje = pagos.filter((p) => p.idViaje === viaje?.idViaje);

  return (
    <>
      <BarraImpresion lista={lista} titulo={`Ficha · ${nombre}`} />
      <Hoja>
        <Membrete>
          <Typography sx={{ fontSize: '13px !important', fontWeight: 700, letterSpacing: '0.06em' }}>FICHA DEL ALUMNO</Typography>
          <Typography sx={{ fontWeight: 600, mt: 0.5 }}>{nombre} · DNI {formatDni(pasajero.dni)}</Typography>
          <Typography sx={{ color: `${colorTokens.text.secondary} !important`, mt: 0.25 }}>
            Emitida el {ahora.format('DD/MM/YYYY')} a las {ahora.format('HH:mm')}
          </Typography>
          <Box sx={{ mt: 0.75 }}>
            <ChipImpreso
              fondo={moroso ? (pasajero.alertaMorosidad === 'ROJO' ? colorTokens.error.light : colorTokens.warning.light) : colorTokens.success.light}
              color={moroso ? (pasajero.alertaMorosidad === 'ROJO' ? colorTokens.error.main : colorTokens.warning.main) : colorTokens.success.main}
            >
              {textoMorosidad(pasajero.alertaMorosidad, pasajero.mesesAdeudados)}
            </ChipImpreso>
          </Box>
        </Membrete>

        <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1.5 }}>
          <Caja titulo="Datos personales">
            <ParDato label="Nombres">{pasajero.nombres}</ParDato>
            <ParDato label="Apellido">{pasajero.apellido}</ParDato>
            <ParDato label="DNI">{formatDni(pasajero.dni)}</ParDato>
            <ParDato label="Fecha de nacimiento">{formatFecha(pasajero.fechaNacimiento)} ({edad(pasajero.fechaNacimiento)} años)</ParDato>
            <ParDato label="Nacionalidad">{pasajero.nacionalidad}</ParDato>
            <ParDato label="Alergias">{pasajero.alergia || 'Ninguna'}</ParDato>
            <ParDato label="Dieta">{pasajero.dieta || 'Sin indicaciones'}</ParDato>
          </Caja>
          <Caja titulo="Domicilio e institución">
            <ParDato label="Email">{pasajero.email}</ParDato>
            <ParDato label="Domicilio">{pasajero.domicilio}</ParDato>
            <ParDato label="Ciudad">{[pasajero.ciudad?.ciudad, pasajero.provincia?.provincia].filter(Boolean).join(', ')}</ParDato>
            <ParDato label="Institución">{pasajero.institucion?.institucion}</ParDato>
            <ParDato label="N° de factura">{pasajero.idFactura}</ParDato>
          </Caja>
          <Caja titulo="Pasaporte">
            {pasajero.pasaporte ? (
              <>
                <ParDato label="Número">{pasajero.pasaporte.numeroPasaporte}</ParDato>
                <ParDato label="País emisor">{pasajero.pasaporte.paisEmisor?.pais}</ParDato>
                <ParDato label="Emisión">{formatFecha(pasajero.pasaporte.fechaEmision)}</ParDato>
                <ParDato label="Vencimiento">{formatFecha(pasajero.pasaporte.fechaVencimiento)}</ParDato>
              </>
            ) : (
              <Typography sx={{ color: `${colorTokens.text.muted} !important` }}>Sin pasaporte cargado</Typography>
            )}
          </Caja>
          <Caja titulo="Documentación del viaje">
            <ParDato label="ETA">{sino(pasajero.etaHecha)}</ParDato>
            <ParDato label="Autorización">
              {sino(pasajero.autorizacionHecha)}
              {pasajero.tipoAutorizacion ? ` · ${TIPOS_AUTORIZACION.find((t) => t.value === pasajero.tipoAutorizacion)?.label}` : ''}
            </ParDato>
            <ParDato label="Asistencia">{sino(pasajero.asistenciaHecha)}{pasajero.asistenciaViajero ? ` · ${pasajero.asistenciaViajero}` : ''}</ParDato>
          </Caja>
        </Box>

        <Box>
          <TituloSeccion>Contactos</TituloSeccion>
          <TablaImpresa
            columnas={['Tipo', 'Nombre', 'Celular', 'Email', 'Domicilio', 'Ocupación']}
            filas={pasajero.contactos.filter((c) => c.estado === 'A').map((c) => [
              TIPOS_CONTACTO.find((t) => t.value === c.tipo)?.label,
              `${c.nombres} ${c.apellido}`,
              c.celular,
              c.email ?? '—',
              c.domicilio ?? '—',
              c.ocupacionLaboral ?? '—',
            ])}
          />
        </Box>

        <Box>
          <TituloSeccion>Viajes</TituloSeccion>
          <TablaImpresa
            columnas={['Programa', 'Salida', 'Regreso', 'Vuelo ida', 'Vuelo vuelta', 'Total']}
            alinear={['left', 'left', 'left', 'left', 'left', 'right']}
            filas={pasajero.viajes.map((v) => {
              const r = fechaRegreso(v);
              return [
                v.programa?.nombrePrograma,
                `${formatFecha(v.fechaSalida)}${esTentativa(v) ? ' (tentativa)' : ''}`,
                r ? formatFecha(r) : 'A definir',
                v.vueloInternacionalIda?.numeroVuelo ?? '—',
                v.vueloInternacionalVuelta?.numeroVuelo ?? '—',
                formatMonto(v.programa?.montoTotalViaje),
              ];
            })}
          />
        </Box>

        {viaje && estadoCuenta && (
          <Box>
            <TituloSeccion>Estado de cuenta · {viaje.programa?.nombrePrograma}</TituloSeccion>
            <Stack direction="row" gap={3} sx={{ mb: 1 }}>
              <span>Total del programa: <b>{formatMonto(estadoCuenta.totalPlan)}</b></span>
              <span>Abonado: <b style={{ color: colorTokens.success.main }}>{formatMonto(estadoCuenta.totalAbonado)}</b></span>
              <span>Saldo pendiente: <b style={{ color: colorTokens.warning.dark }}>{formatMonto(estadoCuenta.saldo)}</b></span>
              <span>{plural(estadoCuenta.cuotas.length, 'cuota')}</span>
            </Stack>
            <Box sx={{ display: 'grid', gridTemplateColumns: '3fr 2fr', gap: 1.5 }}>
              <TablaImpresa
                columnas={['Cuota', 'Vencimiento', 'Monto', 'Pagado', 'Saldo', 'Estado']}
                alinear={['left', 'left', 'right', 'right', 'right', 'left']}
                filas={estadoCuenta.cuotas.map((c) => [
                  `Cuota ${c.numeroCuota}`,
                  formatFecha(c.fechaVencimiento),
                  formatMonto(c.monto),
                  formatMonto(c.aplicado),
                  formatMonto(c.saldo),
                  ESTADO_CUOTA[c.estado],
                ])}
              />
              <TablaImpresa
                columnas={['Pago', 'Fecha', 'Monto', 'Medio']}
                alinear={['left', 'left', 'right', 'left']}
                filas={pagosViaje.map((p, i) => [
                  `Pago ${i + 1}`,
                  formatFecha(p.fechaPago),
                  formatMonto(p.montoAbonado),
                  p.medioDePago?.medioDePago ?? MEDIOS_DE_PAGO.find((m) => m.idMedioDePago === p.idMedioDePago)?.medioDePago,
                ])}
              />
            </Box>
          </Box>
        )}

        <Pie>Montos en {NOMBRE_MONEDA} ({SIMBOLO_MONEDA}). El saldo se calcula como total del programa menos los pagos registrados.</Pie>
      </Hoja>
    </>
  );
};

export default ImprimirFicha;

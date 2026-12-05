import { Box, Button, Chip, Link, Stack, Typography } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import { Link as RouterLink } from 'react-router';
import Tarjeta from '../../../components/Tarjeta';
import Dato, { GrillaDatos } from '../../../components/Dato';
import { ChipEstado } from '../../../components/Chips';
import { IContactoPasajeroResponse, IPasajeroDetalleResponse } from '../../../lib/responses/pasajeros';
import { TIPOS_AUTORIZACION, TIPOS_CONTACTO } from '../../../lib/constants/negocio';
import { rutaInstitucion } from '../../../lib/constants/routes';
import { edad, formatDni, formatFecha } from '../../../lib/utils/format';
import { colorTokens } from '../../../theme';

const EstadoTramite = ({ hecho }: { hecho: boolean }) =>
  hecho ? <Chip color="success" label="Hecha" /> : <Chip color="warning" label="Pendiente" />;

const AbrirLink = ({ href }: { href: string | null }) =>
  href ? (
    <Link href={href} target="_blank" rel="noopener" underline="hover" sx={{ fontSize: 14, fontWeight: 500, display: 'inline-flex', alignItems: 'center', gap: 0.5 }}>
      Abrir link <OpenInNewIcon sx={{ fontSize: 14 }} />
    </Link>
  ) : (
    <Typography component="span" sx={{ fontSize: 13, color: colorTokens.text.muted }}>Sin link</Typography>
  );

type Props = {
  pasajero: IPasajeroDetalleResponse;
  isEditor: boolean;
  onAgregarContacto: () => void;
  onEditarContacto: (c: IContactoPasajeroResponse) => void;
  onBajaContacto: (c: IContactoPasajeroResponse) => void;
};

/** P4 */
const TabDatos = ({ pasajero: p, isEditor, onAgregarContacto, onEditarContacto, onBajaContacto }: Props) => {
  const contactos = p.contactos.filter((c) => c.estado === 'A');
  return (
    <Stack gap={3}>
      <Box sx={{ display: 'grid', gap: 3, gridTemplateColumns: { xs: '1fr', lg: '1fr 1fr' } }}>
        <Tarjeta title="Datos personales">
          <GrillaDatos columnas={2}>
            <Dato label="Nombres">{p.nombres}</Dato>
            <Dato label="Apellido">{p.apellido}</Dato>
            <Dato label="DNI">{formatDni(p.dni)}</Dato>
            <Dato label="Fecha de nacimiento">
              {formatFecha(p.fechaNacimiento)} ({edad(p.fechaNacimiento)} años)
            </Dato>
            <Dato label="Nacionalidad">{p.nacionalidad}</Dato>
            <Dato label="Estado"><ChipEstado estado={p.estado} /></Dato>
          </GrillaDatos>
        </Tarjeta>
        <Tarjeta title="Domicilio y contacto">
          <GrillaDatos columnas={2}>
            <Dato label="Email">{p.email}</Dato>
            <Dato label="Domicilio">{p.domicilio}</Dato>
            <Dato label="Provincia">{p.provincia?.provincia}</Dato>
            <Dato label="Ciudad">{p.ciudad?.ciudad}</Dato>
          </GrillaDatos>
        </Tarjeta>
        <Tarjeta title="Institución y facturación">
          <GrillaDatos columnas={2}>
            <Dato label="Institución">
              <Link component={RouterLink} to={rutaInstitucion(p.idInstitucion)} underline="hover" sx={{ color: 'primary.main', fontWeight: 500 }}>
                {p.institucion?.institucion}
              </Link>
            </Dato>
            <Dato label="N° de factura">{p.idFactura}</Dato>
          </GrillaDatos>
        </Tarjeta>
        <Tarjeta title="Salud y alimentación">
          <GrillaDatos columnas={2}>
            <Dato label="Alergias">{p.alergia ? <Chip color="warning" label={p.alergia} /> : 'Ninguna'}</Dato>
            <Dato label="Dieta">{p.dieta || 'Sin indicaciones'}</Dato>
          </GrillaDatos>
        </Tarjeta>
      </Box>

      <Tarjeta title="Documentación del viaje">
        <GrillaDatos columnas={3}>
          <Dato label="ETA">
            <Stack direction="row" alignItems="center" gap={1.5}>
              <EstadoTramite hecho={p.etaHecha} />
              <AbrirLink href={p.linkETA} />
            </Stack>
          </Dato>
          <Dato label="Autorización de viaje">
            <Stack direction="row" alignItems="center" gap={1} flexWrap="wrap">
              <EstadoTramite hecho={p.autorizacionHecha} />
              {p.tipoAutorizacion && (
                <Chip color="primary" label={TIPOS_AUTORIZACION.find((t) => t.value === p.tipoAutorizacion)?.label} />
              )}
              <AbrirLink href={p.linkAutorizacion} />
            </Stack>
          </Dato>
          <Dato label="Asistencia al viajero">
            <Stack direction="row" alignItems="center" gap={1.5}>
              <EstadoTramite hecho={p.asistenciaHecha} />
              <Typography sx={{ fontSize: 14 }}>{p.asistenciaViajero || '—'}</Typography>
            </Stack>
          </Dato>
        </GrillaDatos>
      </Tarjeta>

      <Tarjeta
        title="Contactos (padres / tutores)"
        extra={<Chip color={contactos.length >= 2 ? 'success' : 'warning'} label={`${contactos.length} cargados`} />}
        acciones={
          isEditor && (
            <Button variant="outlined" startIcon={<AddIcon />} onClick={onAgregarContacto}>
              Agregar contacto
            </Button>
          )
        }
      >
        {contactos.length === 0 && (
          <Typography sx={{ fontSize: 14, color: 'text.secondary' }}>Todavía no tiene contactos cargados.</Typography>
        )}
        <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', lg: '1fr 1fr' } }}>
          {contactos.map((c) => (
            <Box key={c.idContacto} sx={{ border: '1px solid', borderColor: 'divider', borderRadius: '10px', p: 2.5, display: 'flex', flexDirection: 'column', gap: 2 }}>
              <Stack direction="row" alignItems="center" justifyContent="space-between" gap={1}>
                <Stack direction="row" alignItems="center" gap={1}>
                  <Typography sx={{ fontSize: 15, fontWeight: 600 }}>
                    {c.nombres} {c.apellido}
                  </Typography>
                  <Chip color="primary" label={TIPOS_CONTACTO.find((t) => t.value === c.tipo)?.label} />
                </Stack>
                {isEditor && (
                  <Stack direction="row" gap={0.5}>
                    <Button size="small" color="error" onClick={() => onBajaContacto(c)}>Dar de baja</Button>
                    <Button size="small" onClick={() => onEditarContacto(c)} sx={{ color: 'primary.main' }}>Editar</Button>
                  </Stack>
                )}
              </Stack>
              <GrillaDatos columnas={2}>
                <Dato label="Email">{c.email || '—'}</Dato>
                <Dato label="Celular">{c.celular}</Dato>
                <Dato label="Domicilio">{c.domicilio || '—'}</Dato>
                <Dato label="Ocupación laboral">{c.ocupacionLaboral || '—'}</Dato>
              </GrillaDatos>
            </Box>
          ))}
        </Box>
      </Tarjeta>
    </Stack>
  );
};

export default TabDatos;

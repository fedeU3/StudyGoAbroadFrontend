import { useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Card,
  Chip,
  Stack,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tabs,
  TextField,
  Typography,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import { useSearchParams } from 'react-router';
import EncabezadoPagina from '../../components/EncabezadoPagina';
import AvatarIniciales from '../../components/Avatar';
import DialogoBase from '../../components/DialogoBase';
import { EstadoError, FilasSkeleton } from '../../components/Estados';
import DialogoUsuario from './DialogoUsuario';
import { useUsuarios } from '../../lib/hooks/useAuth';
import { useAeropuertos, useCrearAeropuerto, useEditarAeropuerto } from '../../lib/hooks/useCatalogos';
import { useViewContext } from '../../lib/hooks/contextHooks/useViewContext';
import { IUsuarioResponse } from '../../lib/responses/auth';
import { IAeropuertoResponse } from '../../lib/responses/catalogos';
import { mensajeDeError } from '../../lib/utils/errors';

const Usuarios = () => {
  const { usuarios, isLoading, error, refetch } = useUsuarios();
  const [editando, setEditando] = useState<IUsuarioResponse | null>(null);
  return (
    <Stack gap={3}>
      <Alert severity="info">Los usuarios los crea el equipo técnico. Desde acá podés cambiar el rol o restablecer la contraseña.</Alert>
      {error ? (
        <EstadoError titulo="No pudimos cargar los usuarios" onRetry={() => refetch()} />
      ) : (
        <Card sx={{ overflow: 'hidden' }}>
          {isLoading ? (
            <FilasSkeleton columnas={4} filas={4} />
          ) : (
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Usuario</TableCell>
                    <TableCell>Rol</TableCell>
                    <TableCell>Permisos</TableCell>
                    <TableCell />
                  </TableRow>
                </TableHead>
                <TableBody>
                  {usuarios.map((u) => (
                    <TableRow key={u.idUsuario}>
                      <TableCell>
                        <Stack direction="row" alignItems="center" gap={1.5}>
                          <AvatarIniciales texto={u.usuario[0]?.toUpperCase()} />
                          <Typography sx={{ fontSize: 14, fontWeight: 600 }}>{u.usuario}</Typography>
                        </Stack>
                      </TableCell>
                      <TableCell>{u.rol === 'EDITOR' ? <Chip color="primary" label="Editor" /> : <Chip label="Lector" />}</TableCell>
                      <TableCell sx={{ color: 'text.secondary' }}>
                        {u.rol === 'EDITOR' ? 'Puede ver, cargar, editar y dar de baja' : 'Solo puede ver la información'}
                      </TableCell>
                      <TableCell align="right">
                        <Button size="small" startIcon={<EditOutlinedIcon />} sx={{ color: 'primary.main' }} onClick={() => setEditando(u)}>Editar</Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </Card>
      )}
      <DialogoUsuario usuario={editando} onClose={() => setEditando(null)} />
    </Stack>
  );
};

type DatosAeropuerto = { codigoIATA: string; aeropuerto: string };
type ErroresAeropuerto = Partial<Record<keyof DatosAeropuerto, string>>;

const VACIO: DatosAeropuerto = { codigoIATA: '', aeropuerto: '' };

/** Normaliza lo que se tipea en el campo de código: solo letras, en mayúsculas, hasta 3 */
const limpiarCodigo = (valor: string) => valor.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 3);

const validarAeropuerto = (d: DatosAeropuerto): ErroresAeropuerto => {
  const errores: ErroresAeropuerto = {};
  if (!/^[A-Z]{3}$/.test(d.codigoIATA)) errores.codigoIATA = 'Tienen que ser 3 letras.';
  if (!d.aeropuerto.trim()) errores.aeropuerto = 'Escribí el nombre del aeropuerto.';
  return errores;
};

const CamposAeropuerto = ({
  datos,
  errores,
  onChange,
  onEnter,
}: {
  datos: DatosAeropuerto;
  errores: ErroresAeropuerto;
  onChange: (d: DatosAeropuerto) => void;
  onEnter?: () => void;
}) => (
  <>
    <TextField
      label="Código IATA"
      placeholder="Ej.: EZE"
      value={datos.codigoIATA}
      onChange={(e) => onChange({ ...datos, codigoIATA: limpiarCodigo(e.target.value) })}
      onKeyDown={(e) => e.key === 'Enter' && onEnter?.()}
      error={!!errores.codigoIATA}
      helperText={errores.codigoIATA ?? '3 letras'}
      sx={{ width: { sm: 150 }, flexShrink: 0 }}
    />
    <TextField
      label="Nombre del aeropuerto"
      placeholder="Ej.: Aeropuerto Internacional Ministro Pistarini - Ezeiza Argentina"
      value={datos.aeropuerto}
      onChange={(e) => onChange({ ...datos, aeropuerto: e.target.value })}
      onKeyDown={(e) => e.key === 'Enter' && onEnter?.()}
      error={!!errores.aeropuerto}
      helperText={errores.aeropuerto ?? ' '}
      slotProps={{ htmlInput: { maxLength: 120 } }}
      sx={{ flex: 1 }}
    />
  </>
);

const Aeropuertos = () => {
  const { notification } = useViewContext();
  const { aeropuertos, isLoading, error, refetch } = useAeropuertos();
  const crear = useCrearAeropuerto();
  const editar = useEditarAeropuerto();
  const [nuevo, setNuevo] = useState<DatosAeropuerto>(VACIO);
  const [erroresNuevo, setErroresNuevo] = useState<ErroresAeropuerto>({});
  const [editando, setEditando] = useState<IAeropuertoResponse | null>(null);
  const [datosEdicion, setDatosEdicion] = useState<DatosAeropuerto>(VACIO);
  const erroresEdicion = validarAeropuerto(datosEdicion);

  const agregar = () => {
    const errores = validarAeropuerto(nuevo);
    setErroresNuevo(errores);
    if (Object.keys(errores).length) return;
    crear.mutate(
      { codigoIATA: nuevo.codigoIATA, aeropuerto: nuevo.aeropuerto.trim() },
      {
        onSuccess: () => {
          setNuevo(VACIO);
          notification.show({ content: 'Aeropuerto agregado', severity: 'success' });
        },
        onError: (e) => notification.show({ content: mensajeDeError(e), severity: 'error' }),
      },
    );
  };

  const abrirEdicion = (a: IAeropuertoResponse) => {
    setEditando(a);
    setDatosEdicion({ codigoIATA: a.codigoIATA, aeropuerto: a.aeropuerto });
  };

  const guardarEdicion = () =>
    editando &&
    editar.mutate(
      { id: editando.idAeropuerto, data: { codigoIATA: datosEdicion.codigoIATA, aeropuerto: datosEdicion.aeropuerto.trim() } },
      {
        onSuccess: () => {
          setEditando(null);
          notification.show({ content: 'Aeropuerto actualizado', severity: 'success' });
        },
        onError: (e) => notification.show({ content: mensajeDeError(e), severity: 'error' }),
      },
    );

  return (
    <Stack gap={3}>
      <Card sx={{ p: 3 }}>
        <Typography sx={{ fontSize: 14, fontWeight: 600, mb: 2 }}>Nuevo aeropuerto</Typography>
        <Stack direction={{ xs: 'column', sm: 'row' }} gap={1.5} alignItems={{ sm: 'flex-start' }}>
          <CamposAeropuerto
            datos={nuevo}
            errores={erroresNuevo}
            onChange={(d) => {
              setNuevo(d);
              setErroresNuevo({});
            }}
            onEnter={agregar}
          />
          <Button variant="contained" startIcon={<AddIcon />} onClick={agregar} disabled={crear.isPending} sx={{ height: 48, flexShrink: 0 }}>
            Agregar
          </Button>
        </Stack>
      </Card>
      {error ? (
        <EstadoError titulo="No pudimos cargar los aeropuertos" onRetry={() => refetch()} />
      ) : (
        <Card sx={{ overflow: 'hidden' }}>
          {isLoading ? (
            <FilasSkeleton columnas={3} avatar={false} />
          ) : (
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Código</TableCell>
                    <TableCell>Aeropuerto</TableCell>
                    <TableCell />
                  </TableRow>
                </TableHead>
                <TableBody>
                  {[...aeropuertos].sort((a, b) => a.aeropuerto.localeCompare(b.aeropuerto)).map((a) => (
                    <TableRow key={a.idAeropuerto}>
                      <TableCell sx={{ fontWeight: 700, width: 100 }}>{a.codigoIATA}</TableCell>
                      <TableCell>{a.aeropuerto}</TableCell>
                      <TableCell align="right">
                        <Button size="small" startIcon={<EditOutlinedIcon />} sx={{ color: 'primary.main' }} onClick={() => abrirEdicion(a)}>
                          Editar
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </Card>
      )}
      <DialogoBase
        open={!!editando}
        onClose={() => setEditando(null)}
        width={560}
        title="Editar aeropuerto"
        actions={
          <>
            <Button variant="outlined" onClick={() => setEditando(null)}>Cancelar</Button>
            <Button variant="contained" onClick={guardarEdicion} disabled={Object.keys(erroresEdicion).length > 0 || editar.isPending}>Guardar</Button>
          </>
        }
      >
        <Stack direction={{ xs: 'column', sm: 'row' }} gap={1.5} alignItems={{ sm: 'flex-start' }}>
          <CamposAeropuerto datos={datosEdicion} errores={erroresEdicion} onChange={setDatosEdicion} />
        </Stack>
        <Typography sx={{ fontSize: 12, color: 'text.secondary' }}>El cambio se ve en todos los vuelos y viajes que usan este aeropuerto.</Typography>
      </DialogoBase>
    </Stack>
  );
};

/** D1 / D2 / D3 */
const Administracion = () => {
  const [params, setParams] = useSearchParams();
  const tab = params.get('tab') === 'aeropuertos' ? 'aeropuertos' : 'usuarios';
  return (
    <>
      <EncabezadoPagina title="Administración" subtitle="Solo para usuarios con rol Editor." />
      <Box>
        <Tabs value={tab} onChange={(_, t) => setParams({ tab: t }, { replace: true })}>
          <Tab value="usuarios" label="Usuarios" />
          <Tab value="aeropuertos" label="Aeropuertos" />
        </Tabs>
      </Box>
      {tab === 'usuarios' ? <Usuarios /> : <Aeropuertos />}
    </>
  );
};

export default Administracion;

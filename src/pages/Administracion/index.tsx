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
import { codigoAeropuerto } from '../../lib/utils/viajes';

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

const FORMATO_AEROPUERTO = /^.+\([A-Z0-9]{3,4}\)\s*$/;

const Aeropuertos = () => {
  const { notification } = useViewContext();
  const { aeropuertos, isLoading, error, refetch } = useAeropuertos();
  const crear = useCrearAeropuerto();
  const editar = useEditarAeropuerto();
  const [nuevo, setNuevo] = useState('');
  const [errorNuevo, setErrorNuevo] = useState<string>();
  const [corrigiendo, setCorrigiendo] = useState<IAeropuertoResponse | null>(null);
  const [nombre, setNombre] = useState('');

  const agregar = () => {
    const valor = nuevo.trim();
    if (!FORMATO_AEROPUERTO.test(valor)) return setErrorNuevo('Escribí el nombre y el código del aeropuerto entre paréntesis.');
    setErrorNuevo(undefined);
    crear.mutate(valor, {
      onSuccess: () => {
        setNuevo('');
        notification.show({ content: 'Aeropuerto agregado', severity: 'success' });
      },
      onError: (e) => notification.show({ content: mensajeDeError(e), severity: 'error' }),
    });
  };

  const guardarNombre = () =>
    corrigiendo &&
    editar.mutate(
      { id: corrigiendo.idAeropuerto, aeropuerto: nombre.trim() },
      {
        onSuccess: () => {
          setCorrigiendo(null);
          notification.show({ content: 'Nombre corregido', severity: 'success' });
        },
        onError: (e) => notification.show({ content: mensajeDeError(e), severity: 'error' }),
      },
    );

  return (
    <Stack gap={3}>
      <Card sx={{ p: 3 }}>
        <Stack direction={{ xs: 'column', sm: 'row' }} gap={1.5} alignItems={{ sm: 'flex-start' }}>
          <TextField
            label="Nuevo aeropuerto"
            placeholder="Ej.: Ministro Pistarini (EZE)"
            value={nuevo}
            onChange={(e) => setNuevo(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && agregar()}
            error={!!errorNuevo}
            helperText={errorNuevo ?? 'Escribí el nombre y el código del aeropuerto entre paréntesis.'}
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
                      <TableCell sx={{ fontWeight: 700, width: 100 }}>{codigoAeropuerto(a.aeropuerto)}</TableCell>
                      <TableCell>{a.aeropuerto}</TableCell>
                      <TableCell align="right">
                        <Button size="small" sx={{ color: 'primary.main' }} onClick={() => { setCorrigiendo(a); setNombre(a.aeropuerto); }}>
                          Corregir nombre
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
        open={!!corrigiendo}
        onClose={() => setCorrigiendo(null)}
        width={480}
        title="Corregir nombre del aeropuerto"
        actions={
          <>
            <Button variant="outlined" onClick={() => setCorrigiendo(null)}>Cancelar</Button>
            <Button variant="contained" onClick={guardarNombre} disabled={!FORMATO_AEROPUERTO.test(nombre.trim()) || editar.isPending}>Guardar</Button>
          </>
        }
      >
        <TextField label="Aeropuerto" value={nombre} onChange={(e) => setNombre(e.target.value)}
          error={!FORMATO_AEROPUERTO.test(nombre.trim())}
          helperText="Escribí el nombre y el código del aeropuerto entre paréntesis." />
        <Typography sx={{ fontSize: 12, color: 'text.secondary' }}>El cambio se ve en todos los vuelos que usan este aeropuerto.</Typography>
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

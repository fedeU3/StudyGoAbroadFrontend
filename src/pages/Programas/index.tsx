import { useState } from 'react';
import {
  Box,
  Button,
  Card,
  Chip,
  FormControlLabel,
  IconButton,
  Menu,
  MenuItem,
  Switch,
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
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import SchoolOutlinedIcon from '@mui/icons-material/SchoolOutlined';
import { useNavigate } from 'react-router';
import EncabezadoPagina from '../../components/EncabezadoPagina';
import AvisoSoloLectura from '../../components/AvisoSoloLectura';
import DialogoConfirmar from '../../components/DialogoConfirmar';
import { EstadoError, EstadoVacio, FilasSkeleton } from '../../components/Estados';
import DialogoPrograma from './DialogoPrograma';
import { useEditarPrograma, useProgramas } from '../../lib/hooks/useProgramas';
import { usePaises, useTiposProgramas } from '../../lib/hooks/useCatalogos';
import { useAuthContext } from '../../lib/hooks/contextHooks/useAuthContext';
import { useViewContext } from '../../lib/hooks/contextHooks/useViewContext';
import { IProgramaDetalleResponse } from '../../lib/responses/programas';
import { rutaPrograma } from '../../lib/constants/routes';
import { formatMonto, plural } from '../../lib/utils/format';
import { mensajeDeError } from '../../lib/utils/errors';
import { colorTokens } from '../../theme';

/** G1 */
const Programas = () => {
  const navigate = useNavigate();
  const { isEditor } = useAuthContext();
  const { notification } = useViewContext();
  const [tipo, setTipo] = useState('');
  const [pais, setPais] = useState('');
  const [incluirBajas, setIncluirBajas] = useState(false);
  const [dialogo, setDialogo] = useState<IProgramaDetalleResponse | null | undefined>(undefined);
  const [menu, setMenu] = useState<{ el: HTMLElement; p: IProgramaDetalleResponse } | null>(null);
  const [baja, setBaja] = useState<IProgramaDetalleResponse | null>(null);
  const { programas, isLoading, error, refetch } = useProgramas({
    idTipoPrograma: tipo ? Number(tipo) : undefined,
    idPaisDestino: pais ? Number(pais) : undefined,
    incluirBajas: incluirBajas || undefined,
  });
  const { tiposProgramas } = useTiposProgramas();
  const { paises } = usePaises();
  const { programas: todos } = useProgramas({ incluirBajas: true });
  const paisesConProgramas = paises.filter((p) => todos.some((t) => t.idPaisDestino === p.idPais));
  const editar = useEditarPrograma();
  const nombrePais = (id: number) => paises.find((p) => p.idPais === id)?.pais ?? '—';

  const cambiarEstado = (p: IProgramaDetalleResponse, estado: 'A' | 'B') =>
    editar.mutate(
      { id: p.idPrograma, data: { estado } },
      {
        onSuccess: () => {
          notification.show({ content: estado === 'B' ? `${p.nombrePrograma} quedó dado de baja` : `${p.nombrePrograma} está activo de nuevo`, severity: 'success' });
          setBaja(null);
        },
        onError: (e) => notification.show({ content: mensajeDeError(e), severity: 'error' }),
      },
    );

  return (
    <>
      <EncabezadoPagina
        title="Programas"
        subtitle={isLoading ? 'Cargando programas…' : plural(programas.length, incluirBajas ? 'programa' : 'programa activo', incluirBajas ? 'programas' : 'programas activos')}
        acciones={isEditor && <Button variant="contained" startIcon={<AddIcon />} onClick={() => setDialogo(null)}>Nuevo programa</Button>}
      />
      <AvisoSoloLectura />
      <Card sx={{ p: '20px 16px 16px' }}>
        <Box sx={{ display: 'grid', gap: 1.5, gridTemplateColumns: { xs: '1fr', md: '1fr 1fr auto' }, alignItems: 'center' }}>
          <TextField select label="Tipo de programa" value={tipo} onChange={(e) => setTipo(e.target.value)} slotProps={{ inputLabel: { shrink: true }, select: { displayEmpty: true } }}>
            <MenuItem value="">Todos</MenuItem>
            {tiposProgramas.map((t) => <MenuItem key={t.idTipoPrograma} value={String(t.idTipoPrograma)}>{t.tipoPrograma}</MenuItem>)}
          </TextField>
          <TextField select label="País de destino" value={pais} onChange={(e) => setPais(e.target.value)} slotProps={{ inputLabel: { shrink: true }, select: { displayEmpty: true } }}>
            <MenuItem value="">Todos</MenuItem>
            {paisesConProgramas.map((p) => <MenuItem key={p.idPais} value={String(p.idPais)}>{p.pais}</MenuItem>)}
          </TextField>
          <FormControlLabel control={<Switch checked={incluirBajas} onChange={(e) => setIncluirBajas(e.target.checked)} />} label="Mostrar dados de baja" />
        </Box>
      </Card>

      {error ? (
        <EstadoError titulo="No pudimos cargar los programas" onRetry={() => refetch()} />
      ) : (
        <Card sx={{ overflow: 'hidden' }}>
          {isLoading ? (
            <FilasSkeleton columnas={6} avatar={false} />
          ) : programas.length === 0 ? (
            <EstadoVacio icono={<SchoolOutlinedIcon sx={{ fontSize: 28 }} />} titulo="No hay programas para mostrar" texto="Probá cambiando los filtros." />
          ) : (
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Programa</TableCell>
                    <TableCell>Tipo</TableCell>
                    <TableCell>Destino</TableCell>
                    <TableCell>Excursión</TableCell>
                    <TableCell>Duración</TableCell>
                    <TableCell align="right">Monto total</TableCell>
                    <TableCell />
                  </TableRow>
                </TableHead>
                <TableBody>
                  {programas.map((p) => (
                    <TableRow key={p.idPrograma} hover sx={{ cursor: 'pointer', opacity: p.estado === 'B' ? 0.6 : 1 }} onClick={() => navigate(rutaPrograma(p.idPrograma))}>
                      <TableCell>
                        <Typography sx={{ fontSize: 14, fontWeight: 600 }}>{p.nombrePrograma}</Typography>
                        <Typography sx={{ fontSize: 12, color: 'text.secondary', mt: 0.25 }}>
                          {p.estado === 'B' ? 'Dado de baja' : p.institucionReceptora}
                        </Typography>
                      </TableCell>
                      <TableCell>{p.tipoPrograma ? <Chip color="primary" label={p.tipoPrograma.tipoPrograma} /> : '—'}</TableCell>
                      <TableCell>{p.paisDestino?.pais ?? nombrePais(p.idPaisDestino)}</TableCell>
                      <TableCell>{p.paisExcursion?.pais ?? nombrePais(p.idPaisExcursion)}</TableCell>
                      <TableCell>{p.duracionPrograma} días</TableCell>
                      <TableCell align="right" sx={{ fontWeight: 600 }}>{formatMonto(p.montoTotalViaje)}</TableCell>
                      <TableCell align="right" sx={{ whiteSpace: 'nowrap' }} onClick={(e) => e.stopPropagation()}>
                        {isEditor ? (
                          <>
                            <IconButton size="small" onClick={() => setDialogo(p)}><EditOutlinedIcon fontSize="small" /></IconButton>
                            <IconButton size="small" onClick={(e) => setMenu({ el: e.currentTarget, p })}><MoreVertIcon fontSize="small" /></IconButton>
                          </>
                        ) : (
                          <ChevronRightIcon sx={{ color: colorTokens.text.muted }} />
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </Card>
      )}

      <Menu anchorEl={menu?.el} open={!!menu} onClose={() => setMenu(null)}>
        <MenuItem onClick={() => { navigate(rutaPrograma(menu!.p.idPrograma)); setMenu(null); }}>Ver programa</MenuItem>
        {menu?.p.estado === 'A' ? (
          <MenuItem sx={{ color: 'error.main' }} onClick={() => { setBaja(menu.p); setMenu(null); }}>Dar de baja</MenuItem>
        ) : (
          <MenuItem onClick={() => { cambiarEstado(menu!.p, 'A'); setMenu(null); }}>Reactivar</MenuItem>
        )}
      </Menu>
      <DialogoPrograma open={dialogo !== undefined} onClose={() => setDialogo(undefined)} programa={dialogo} />
      <DialogoConfirmar
        open={!!baja}
        onClose={() => setBaja(null)}
        title={`¿Dar de baja ${baja?.nombrePrograma ?? ''}?`}
        texto="Va a dejar de aparecer en los listados y no se va a poder elegir para nuevos viajes. Sus viajes se conservan."
        nota="Para volver a encontrarlo, activá “Mostrar dados de baja”."
        confirmar="Dar de baja"
        loading={editar.isPending}
        onConfirm={() => baja && cambiarEstado(baja, 'B')}
      />
    </>
  );
};

export default Programas;

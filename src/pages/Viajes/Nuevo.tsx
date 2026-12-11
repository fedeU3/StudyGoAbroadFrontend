import { useMemo, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Card,
  Checkbox,
  Chip,
  InputAdornment,
  MenuItem,
  Radio,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import { DatePicker } from '@mui/x-date-pickers';
import dayjs from 'dayjs';
import { useNavigate } from 'react-router';
import EncabezadoPagina from '../../components/EncabezadoPagina';
import Tarjeta from '../../components/Tarjeta';
import Dato, { GrillaDatos } from '../../components/Dato';
import CeldaPersona from '../../components/CeldaPersona';
import SelectorVuelo, { validarTramos } from '../../components/SelectorVuelo';
import { ChipReserva, Ruta, TRAMOS } from '../../components/Vuelos';
import Pasos from './components/Pasos';
import { useProgramas } from '../../lib/hooks/useProgramas';
import { useTiposProgramas } from '../../lib/hooks/useCatalogos';
import { useVuelos } from '../../lib/hooks/useVuelos';
import { usePasajeros, usePasajerosDetalle } from '../../lib/hooks/usePasajeros';
import { useCrearViaje } from '../../lib/hooks/useViajes';
import { useDebounce } from '../../lib/hooks/useDebounce';
import { useViewContext } from '../../lib/hooks/contextHooks/useViewContext';
import { IProgramaDetalleResponse } from '../../lib/responses/programas';
import { IPasajeroResponse } from '../../lib/responses/pasajeros';
import { IVueloResponse } from '../../lib/responses/vuelos';
import { ROUTES, rutaViaje } from '../../lib/constants/routes';
import { formatDni, formatFecha, formatFechaHora, formatMonto, listaConY, plural } from '../../lib/utils/format';
import { mensajeDeError } from '../../lib/utils/errors';
import { colorTokens } from '../../theme';

type Vuelos = {
  vueloInternacionalIda: IVueloResponse | null;
  vueloInternacionalVuelta: IVueloResponse | null;
  vueloNacionalIda: IVueloResponse | null;
  vueloNacionalVuelta: IVueloResponse | null;
};

const SIN_VUELOS: Vuelos = {
  vueloInternacionalIda: null,
  vueloInternacionalVuelta: null,
  vueloNacionalIda: null,
  vueloNacionalVuelta: null,
};

const TarjetaElegible = ({ elegido, onClick, children }: { elegido: boolean; onClick: () => void; children: React.ReactNode }) => (
  <Box
    onClick={onClick}
    sx={{
      display: 'flex',
      gap: 1,
      p: '14px 16px 14px 8px',
      borderRadius: '10px',
      border: '1px solid',
      borderColor: elegido ? 'primary.main' : 'divider',
      bgcolor: elegido ? colorTokens.primary.light : '#fff',
      cursor: 'pointer',
      '&:hover': { borderColor: elegido ? 'primary.main' : colorTokens.grey[300] },
    }}
  >
    {children}
  </Box>
);

const LineaResumen = ({ label, children, vacio }: { label: string; children?: React.ReactNode; vacio?: boolean }) => (
  <Box sx={{ py: 1.5, borderBottom: '1px solid', borderColor: colorTokens.page.borderLight, '&:last-of-type': { borderBottom: 'none' } }}>
    <Typography sx={{ fontSize: 12, fontWeight: 600, color: colorTokens.text.muted, textTransform: 'uppercase', letterSpacing: '0.05em' }}>{label}</Typography>
    <Box sx={{ fontSize: 14, fontWeight: 500, mt: 0.5, color: vacio ? colorTokens.text.muted : colorTokens.text.primary }}>
      {vacio ? 'Sin elegir' : children}
    </Box>
  </Box>
);

/** V1–V4: alta de un viaje en 4 pasos */
const NuevoViaje = () => {
  const navigate = useNavigate();
  const { notification } = useViewContext();
  const [paso, setPaso] = useState(0);
  const [programa, setPrograma] = useState<IProgramaDetalleResponse | null>(null);
  const [tipo, setTipo] = useState('');
  const [fechaSalida, setFechaSalida] = useState<string>('');
  const [vuelos, setVuelos] = useState<Vuelos>(SIN_VUELOS);
  const [alojamiento, setAlojamiento] = useState('');
  const [elegidos, setElegidos] = useState<Map<number, IPasajeroResponse>>(new Map());
  const [busqueda, setBusqueda] = useState('');
  const [errorPaso, setErrorPaso] = useState<string>();

  const { programas } = useProgramas();
  const { tiposProgramas } = useTiposProgramas();
  const { vuelos: listaVuelos } = useVuelos({ desde: dayjs().format('YYYY-MM-DD'), limit: 100 });
  const search = useDebounce(busqueda.trim());
  const { pasajeros, isLoading: cargandoPasajeros } = usePasajeros({ search: search || undefined, limit: 50 }, paso === 2);
  const detalles = usePasajerosDetalle([...elegidos.keys()], paso === 3);
  const crear = useCrearViaje();

  const programasFiltrados = programas.filter((p) => !tipo || p.idTipoPrograma === Number(tipo));
  const fechaEfectiva = vuelos.vueloInternacionalIda ? dayjs(vuelos.vueloInternacionalIda.fecha).format('YYYY-MM-DD') : fechaSalida;
  const regreso = vuelos.vueloInternacionalVuelta?.fecha ?? null;
  const erroresTramos = validarTramos(vuelos);
  const cantidadVuelos = Object.values(vuelos).filter(Boolean).length;

  // Pasaportes vencidos o que vencen antes de la vuelta (o de la salida)
  const limite = regreso ? dayjs(regreso).format('YYYY-MM-DD') : fechaEfectiva;
  const conProblemas = detalles
    .filter((d) => d && (!d.pasaporte || (limite && d.pasaporte.fechaVencimiento < limite)))
    .map((d) => d!);

  const siguiente = () => {
    setErrorPaso(undefined);
    if (paso === 0 && !programa) return setErrorPaso('Elegí un programa para seguir.');
    if (paso === 1) {
      if (!fechaEfectiva) return setErrorPaso('Cargá la fecha de salida (tentativa) o el vuelo internacional de ida.');
      if (Object.keys(erroresTramos).length) return setErrorPaso('Revisá los vuelos marcados en rojo.');
    }
    setPaso((p) => p + 1);
  };

  const guardar = () =>
    programa &&
    crear.mutate(
      {
        idPrograma: programa.idPrograma,
        ...(vuelos.vueloInternacionalIda ? {} : { fechaSalida }),
        idVueloInternacionalIda: vuelos.vueloInternacionalIda?.idVuelo ?? null,
        idVueloInternacionalVuelta: vuelos.vueloInternacionalVuelta?.idVuelo ?? null,
        idVueloNacionalIda: vuelos.vueloNacionalIda?.idVuelo ?? null,
        idVueloNacionalVuelta: vuelos.vueloNacionalVuelta?.idVuelo ?? null,
        alojamientoEntreVuelos: alojamiento.trim() || null,
        idsPasajeros: [...elegidos.keys()],
      },
      {
        onSuccess: ({ data }) => {
          notification.show({
            content: data.advertencias?.length ? `Viaje guardado. Atención: ${data.advertencias.join(' ')}` : 'Viaje guardado correctamente',
            severity: data.advertencias?.length ? 'warning' : 'success',
            duration: data.advertencias?.length ? 10000 : undefined,
          });
          navigate(rutaViaje(data.idViaje));
        },
        onError: (e) => notification.show({ content: mensajeDeError(e), severity: 'error' }),
      },
    );

  const alternar = (p: IPasajeroResponse) =>
    setElegidos((m) => {
      const n = new Map(m);
      if (n.has(p.idPasajero)) n.delete(p.idPasajero);
      else n.set(p.idPasajero, p);
      return n;
    });

  const resumenVuelos = useMemo(() => {
    const partes = [vuelos.vueloInternacionalIda?.numeroVuelo, vuelos.vueloInternacionalVuelta?.numeroVuelo].filter(Boolean);
    if (!cantidadVuelos) return 'Sin vuelos (se cargan después)';
    return `${partes.join(' / ') || 'Solo nacionales'}${cantidadVuelos > partes.length ? ` + ${cantidadVuelos - partes.length} nacional${cantidadVuelos - partes.length > 1 ? 'es' : ''}` : ''}`;
  }, [vuelos, cantidadVuelos]);

  return (
    <>
      <EncabezadoPagina
        migas={[{ label: 'Viajes', to: ROUTES.viajes.path }, { label: 'Nuevo viaje' }]}
        title="Nuevo viaje"
        subtitle="Armá el grupo: programa, vuelos y pasajeros que viajan juntos."
      />
      <Pasos actual={paso} />

      <Box sx={{ display: 'grid', gap: 3, gridTemplateColumns: { xs: '1fr', lg: '1fr 320px' }, alignItems: 'start' }}>
        <Card sx={{ p: 3, display: 'flex', flexDirection: 'column', gap: 2.5 }}>
          {paso === 0 && (
            <>
              <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" gap={2}>
                <Box>
                  <Typography variant="h4" component="h2">Elegí el programa</Typography>
                  <Typography sx={{ fontSize: 13, color: 'text.secondary', mt: 0.75 }}>Solo se muestran los programas activos.</Typography>
                </Box>
                <TextField select label="Tipo de programa" value={tipo} onChange={(e) => setTipo(e.target.value)} sx={{ maxWidth: { sm: 240 } }}
                  slotProps={{ inputLabel: { shrink: true }, select: { displayEmpty: true } }}>
                  <MenuItem value="">Todos</MenuItem>
                  {tiposProgramas.map((t) => <MenuItem key={t.idTipoPrograma} value={String(t.idTipoPrograma)}>{t.tipoPrograma}</MenuItem>)}
                </TextField>
              </Stack>
              <Box sx={{ display: 'grid', gap: 1.5, gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' } }}>
                {programasFiltrados.map((p) => (
                  <TarjetaElegible key={p.idPrograma} elegido={programa?.idPrograma === p.idPrograma} onClick={() => setPrograma(p)}>
                    <Radio checked={programa?.idPrograma === p.idPrograma} size="small" sx={{ alignSelf: 'flex-start', mt: -0.5 }} />
                    <Box flex={1} minWidth={0}>
                      <Stack direction="row" alignItems="center" gap={1} flexWrap="wrap">
                        <Typography sx={{ fontSize: 15, fontWeight: 600 }}>{p.nombrePrograma}</Typography>
                        {p.tipoPrograma && <Chip color="primary" label={p.tipoPrograma.tipoPrograma} />}
                      </Stack>
                      <Typography sx={{ fontSize: 13, color: 'text.secondary', mt: 0.5 }}>
                        {p.paisDestino?.pais} · {p.duracionPrograma} días
                      </Typography>
                      <Typography sx={{ fontSize: 14, fontWeight: 700, mt: 0.75 }}>{formatMonto(p.montoTotalViaje)}</Typography>
                    </Box>
                  </TarjetaElegible>
                ))}
                {programasFiltrados.length === 0 && (
                  <Typography sx={{ fontSize: 14, color: 'text.secondary' }}>No hay programas activos de ese tipo.</Typography>
                )}
              </Box>
            </>
          )}

          {paso === 1 && (
            <>
              <Typography variant="h4" component="h2">Elegí los vuelos del grupo</Typography>
              <Alert severity="info">
                Todos los pasajeros del viaje viajan en estos vuelos. Si todavía no compraron los pasajes, cargá una fecha tentativa y agregá los vuelos después.
              </Alert>
              <Stack direction={{ xs: 'column', sm: 'row' }} gap={2} alignItems={{ sm: 'center' }}>
                <Box sx={{ maxWidth: 320, width: '100%' }}>
                  <DatePicker
                    label="Fecha de salida *"
                    format="DD/MM/YYYY"
                    disabled={!!vuelos.vueloInternacionalIda}
                    value={fechaEfectiva ? dayjs(fechaEfectiva) : null}
                    onChange={(d) => setFechaSalida(d && d.isValid() ? d.format('YYYY-MM-DD') : '')}
                    slotProps={{
                      textField: {
                        fullWidth: true,
                        InputLabelProps: { shrink: true },
                        helperText: 'Tentativa hasta que cargues el vuelo internacional de ida: ahí se usa la fecha de ese vuelo.',
                      },
                    }}
                  />
                </Box>
                {vuelos.vueloInternacionalIda ? (
                  <Chip color="success" label={`Definitiva: viene del vuelo ${vuelos.vueloInternacionalIda.numeroVuelo}`} />
                ) : (
                  <Chip color="warning" label="Tentativa" />
                )}
              </Stack>
              {(['I', 'N'] as const).map((t) => (
                <Stack key={t} gap={1.5}>
                  <Box>
                    <Typography sx={{ fontSize: 15, fontWeight: 600 }}>{t === 'I' ? 'Vuelos internacionales' : 'Vuelos nacionales'}</Typography>
                    {t === 'N' && (
                      <Typography sx={{ fontSize: 13, color: 'text.secondary', mt: 0.5 }}>
                        Si el grupo sale desde el interior hasta Ezeiza y vuelve a su ciudad.
                      </Typography>
                    )}
                  </Box>
                  <Box sx={{ display: 'grid', gap: 1.5, gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' } }}>
                    {TRAMOS.filter((tr) => tr.tipo === t).map((tr) => (
                      <Box key={tr.key} sx={{ border: '1px solid', borderColor: 'divider', borderRadius: '10px', p: 2, display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                        <Stack direction="row" alignItems="center" gap={1}>
                          {t === 'I' ? <Chip color="primary" label="Internacional" /> : <Chip color="info" label="Nacional" />}
                          <Typography sx={{ fontSize: 14, fontWeight: 600, flex: 1 }}>{tr.sentido}</Typography>
                          <Chip label="Opcional" />
                        </Stack>
                        <SelectorVuelo
                          label="Vuelo"
                          tipo={t}
                          vuelos={listaVuelos}
                          value={vuelos[tr.key]}
                          onChange={(v) => setVuelos((s) => ({ ...s, [tr.key]: v }))}
                          error={erroresTramos[tr.key]}
                        />
                        {tr.key === 'vueloInternacionalVuelta' && (
                          <Typography sx={{ fontSize: 12, color: 'text.secondary' }}>
                            Si todavía no está confirmado, cargalo después desde el viaje con “Cambiar vuelos”.
                          </Typography>
                        )}
                      </Box>
                    ))}
                  </Box>
                </Stack>
              ))}
              <Typography sx={{ fontSize: 12, color: 'text.secondary' }}>
                Cada vuelta tiene que ser posterior a su ida. Cada selector muestra solo vuelos del tipo que corresponde.
              </Typography>
              <TextField
                label="Alojamiento entre vuelos (opcional)"
                placeholder="Ej. Hotel Ezeiza"
                value={alojamiento}
                onChange={(e) => setAlojamiento(e.target.value)}
                helperText="Si el grupo pasa una noche entre vuelos (por ejemplo, entre el nacional y el internacional), anotá dónde."
                slotProps={{ inputLabel: { shrink: true }, htmlInput: { maxLength: 150 } }}
              />
            </>
          )}

          {paso === 2 && (
            <>
              <Stack direction="row" alignItems="center" gap={1.25}>
                <Typography variant="h4" component="h2">Elegí quiénes viajan</Typography>
                <Chip color="primary" label={`${elegidos.size} seleccionados`} />
              </Stack>
              <Typography sx={{ fontSize: 13, color: 'text.secondary', mt: -1.5 }}>Podés agregar más pasajeros después, desde el viaje.</Typography>
              <TextField
                label="Buscar pasajeros"
                placeholder="Apellido, nombres o DNI"
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                slotProps={{ inputLabel: { shrink: true }, input: { startAdornment: <InputAdornment position="start"><SearchIcon sx={{ fontSize: 20 }} /></InputAdornment> } }}
              />
              <Box sx={{ border: '1px solid', borderColor: 'divider', borderRadius: '10px', maxHeight: 420, overflowY: 'auto' }}>
                {cargandoPasajeros && <Typography sx={{ p: 2, fontSize: 14, color: 'text.secondary' }}>Cargando…</Typography>}
                {!cargandoPasajeros && pasajeros.length === 0 && (
                  <Typography sx={{ p: 2, fontSize: 14, color: 'text.secondary' }}>No encontramos pasajeros.</Typography>
                )}
                {pasajeros.map((p) => (
                  <Stack key={p.idPasajero} direction="row" alignItems="center" gap={1} onClick={() => alternar(p)}
                    sx={{ px: 1, py: 1, cursor: 'pointer', borderBottom: '1px solid', borderColor: colorTokens.page.borderLight, bgcolor: elegidos.has(p.idPasajero) ? colorTokens.primary.light : undefined }}>
                    <Checkbox checked={elegidos.has(p.idPasajero)} size="small" />
                    <CeldaPersona nombres={p.nombres} apellido={p.apellido} size={32}
                      sub={`DNI ${formatDni(p.dni)}${p.institucion ? ` · ${p.institucion.institucion}` : ''}`} />
                  </Stack>
                ))}
              </Box>
            </>
          )}

          {paso === 3 && programa && (
            <>
              <Typography variant="h4" component="h2">Revisá y guardá</Typography>
              {conProblemas.length > 0 && (
                <Alert severity="warning">
                  {plural(conProblemas.length, 'pasajero tiene', 'pasajeros tienen')} el pasaporte vencido, sin cargar o por vencer antes de la vuelta:{' '}
                  {listaConY(conProblemas.map((d) => `${d.nombres} ${d.apellido} (${d.pasaporte ? `vence el ${formatFecha(d.pasaporte.fechaVencimiento)}` : 'sin pasaporte'})`))}.
                  Podés guardar igual y pedir la renovación.
                </Alert>
              )}
              <GrillaDatos columnas={4}>
                <Dato label="Programa">{programa.nombrePrograma}</Dato>
                <Dato label="Tipo">{programa.tipoPrograma?.tipoPrograma}</Dato>
                <Dato label="Destino">{programa.paisDestino?.pais}</Dato>
                <Dato label="Total por pasajero">{formatMonto(programa.montoTotalViaje)}</Dato>
                <Dato label="Salida">
                  {formatFecha(fechaEfectiva)}{!vuelos.vueloInternacionalIda && ' (tentativa)'}
                </Dato>
                <Dato label="Regreso">{regreso ? formatFecha(regreso) : 'A definir'}</Dato>
                <Dato label="Duración">
                  {regreso ? plural(dayjs(regreso).startOf('day').diff(dayjs(fechaEfectiva), 'day'), 'día') : `${programa.duracionPrograma} días (programa)`}
                </Dato>
                <Dato label="Pasajeros">{elegidos.size}</Dato>
              </GrillaDatos>
              <Box>
                <Typography sx={{ fontSize: 15, fontWeight: 600, mb: 1.5 }}>Vuelos del grupo</Typography>
                {cantidadVuelos === 0 ? (
                  <Typography sx={{ fontSize: 14, color: 'text.secondary' }}>Sin vuelos: los cargás cuando se compren los pasajes.</Typography>
                ) : (
                  <TableContainer sx={{ border: '1px solid', borderColor: 'divider', borderRadius: '10px' }}>
                    <Table>
                      <TableHead>
                        <TableRow>
                          <TableCell>Tramo</TableCell>
                          <TableCell>Número</TableCell>
                          <TableCell>Ruta</TableCell>
                          <TableCell>Fecha y hora</TableCell>
                          <TableCell>Misma reserva</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {TRAMOS.filter((t) => vuelos[t.key]).map((t) => {
                          const v = vuelos[t.key]!;
                          return (
                            <TableRow key={t.key}>
                              <TableCell sx={{ fontWeight: 600 }}>{t.label}</TableCell>
                              <TableCell>
                                <Typography sx={{ fontSize: 14, fontWeight: 700, color: 'primary.main' }}>{v.numeroVuelo}</Typography>
                                <Typography sx={{ fontSize: 12, color: 'text.secondary' }}>{v.aerolinea}</Typography>
                              </TableCell>
                              <TableCell><Ruta vuelo={v} /></TableCell>
                              <TableCell>{formatFechaHora(v.fecha)}</TableCell>
                              <TableCell><ChipReserva misma={v.mismaReserva} /></TableCell>
                            </TableRow>
                          );
                        })}
                      </TableBody>
                    </Table>
                  </TableContainer>
                )}
                {alojamiento.trim() && (
                  <Typography sx={{ fontSize: 14, mt: 1.5 }}>
                    <b>Alojamiento entre vuelos:</b> {alojamiento.trim()}
                  </Typography>
                )}
              </Box>
              <Box>
                <Typography sx={{ fontSize: 15, fontWeight: 600, mb: 1.5 }}>Pasajeros ({elegidos.size})</Typography>
                <Stack direction="row" gap={1} flexWrap="wrap">
                  {[...elegidos.values()].map((p) => (
                    <Chip key={p.idPasajero} color="primary" label={`${p.nombres} ${p.apellido}`} sx={{ height: 28 }} />
                  ))}
                  {elegidos.size === 0 && <Typography sx={{ fontSize: 14, color: 'text.secondary' }}>Sin pasajeros: los agregás después.</Typography>}
                </Stack>
              </Box>
            </>
          )}

          {errorPaso && <Alert severity="error">{errorPaso}</Alert>}

          <Stack direction="row" justifyContent="space-between" sx={{ pt: 1 }}>
            {paso === 0 ? (
              <Button onClick={() => navigate(ROUTES.viajes.path)}>Cancelar</Button>
            ) : (
              <Button variant="outlined" onClick={() => setPaso((p) => p - 1)}>Atrás</Button>
            )}
            {paso < 3 ? (
              <Button variant="contained" onClick={siguiente}>Siguiente</Button>
            ) : (
              <Button variant="contained" onClick={guardar} disabled={crear.isPending}>Guardar viaje</Button>
            )}
          </Stack>
        </Card>

        <Tarjeta title="Resumen del viaje" sx={{ gap: 0.5, position: { lg: 'sticky' }, top: { lg: 88 } }}>
          <Box>
            <LineaResumen label="Programa" vacio={!programa}>{programa?.nombrePrograma}</LineaResumen>
            <LineaResumen label="Salida y regreso" vacio={!fechaEfectiva}>
              {formatFecha(fechaEfectiva)}{!vuelos.vueloInternacionalIda && ' (tentativa)'} → {regreso ? formatFecha(regreso) : 'a definir'}
            </LineaResumen>
            <LineaResumen label="Vuelos" vacio={paso < 1}>{resumenVuelos}</LineaResumen>
            <LineaResumen label="Pasajeros" vacio={elegidos.size === 0}>{plural(elegidos.size, 'pasajero')}</LineaResumen>
          </Box>
        </Tarjeta>
      </Box>
    </>
  );
};

export default NuevoViaje;

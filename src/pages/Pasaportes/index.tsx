import { useState } from 'react';
import { Alert, Button, Card, Chip, Table, TableBody, TableCell, TableContainer, TableHead, TableRow } from '@mui/material';
import BadgeOutlinedIcon from '@mui/icons-material/BadgeOutlined';
import { useNavigate } from 'react-router';
import EncabezadoPagina from '../../components/EncabezadoPagina';
import Segmentado from '../../components/Segmentado';
import CeldaPersona from '../../components/CeldaPersona';
import { EstadoError, EstadoVacio, FilasSkeleton } from '../../components/Estados';
import { diasHasta } from '../../components/Chips';
import { usePasaportesPorVencer } from '../../lib/hooks/usePasajeros';
import { usePaises } from '../../lib/hooks/useCatalogos';
import { rutaPasajero } from '../../lib/constants/routes';
import { formatDni, formatFecha, plural } from '../../lib/utils/format';
import { colorTokens } from '../../theme';

const RANGOS = [
  { value: '90', label: 'Próximos 90 días' },
  { value: '180', label: 'Próximos 180 días' },
  { value: '365', label: 'Próximo año' },
];

/** S1 */
const Pasaportes = () => {
  const navigate = useNavigate();
  const [rango, setRango] = useState('90');
  const { pasaportes, isLoading, error, refetch } = usePasaportesPorVencer(Number(rango));
  const { paises } = usePaises();

  return (
    <>
      <EncabezadoPagina
        title="Pasaportes por vencer"
        subtitle={isLoading ? 'Cargando pasaportes…' : `${plural(pasaportes.length, 'pasaporte vencido o por vencer', 'pasaportes vencidos o por vencer')}`}
      />
      <Card sx={{ p: '16px' }}>
        <Segmentado opciones={RANGOS} value={rango} onChange={setRango} />
      </Card>
      <Alert severity="info">
        También aparecen los pasaportes que vencen antes de un vuelo internacional ya asignado, aunque falte más tiempo.
      </Alert>
      {error ? (
        <EstadoError titulo="No pudimos cargar los pasaportes" onRetry={() => refetch()} />
      ) : (
        <Card sx={{ overflow: 'hidden' }}>
          {isLoading ? (
            <FilasSkeleton columnas={7} />
          ) : pasaportes.length === 0 ? (
            <EstadoVacio icono={<BadgeOutlinedIcon sx={{ fontSize: 28 }} />} titulo="No hay pasaportes por vencer" texto="Ningún pasaporte vence en este período ni antes de un viaje asignado." />
          ) : (
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Pasajero</TableCell>
                    <TableCell>DNI</TableCell>
                    <TableCell>N° de pasaporte</TableCell>
                    <TableCell>País emisor</TableCell>
                    <TableCell>Vencimiento</TableCell>
                    <TableCell>Estado</TableCell>
                    <TableCell />
                  </TableRow>
                </TableHead>
                <TableBody>
                  {pasaportes.map((p) => {
                    const dias = diasHasta(p.fechaVencimiento);
                    const antesDelVuelo = !p.vencido && dias > Number(rango);
                    return (
                      <TableRow key={p.idPasaporte} hover>
                        <TableCell><CeldaPersona nombres={p.pasajero.nombres} apellido={p.pasajero.apellido} /></TableCell>
                        <TableCell>{formatDni(p.pasajero.dni)}</TableCell>
                        <TableCell sx={{ fontWeight: 600 }}>{p.numeroPasaporte}</TableCell>
                        <TableCell>{p.paisEmisor?.pais ?? paises.find((x) => x.idPais === p.idPaisEmisor)?.pais ?? '—'}</TableCell>
                        <TableCell sx={{ color: `${p.vencido ? colorTokens.error.main : colorTokens.warning.dark} !important`, fontWeight: 600 }}>
                          {formatFecha(p.fechaVencimiento)}
                        </TableCell>
                        <TableCell>
                          {p.vencido ? (
                            <Chip color="error" label="Vencido" />
                          ) : (
                            <Chip color="warning" label={`En ${plural(dias, 'día')}${antesDelVuelo ? ' · antes del vuelo' : ''}`} />
                          )}
                        </TableCell>
                        <TableCell align="right">
                          <Button size="small" sx={{ color: 'primary.main' }} onClick={() => navigate(`${rutaPasajero(p.pasajero.idPasajero)}?tab=pasaporte`)}>
                            Ver ficha
                          </Button>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </Card>
      )}
    </>
  );
};

export default Pasaportes;

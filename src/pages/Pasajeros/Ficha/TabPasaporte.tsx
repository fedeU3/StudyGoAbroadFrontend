import { Alert, Button, Chip, Stack, Typography } from '@mui/material';
import BadgeOutlinedIcon from '@mui/icons-material/BadgeOutlined';
import Tarjeta from '../../../components/Tarjeta';
import Dato, { GrillaDatos } from '../../../components/Dato';
import { EstadoVacio } from '../../../components/Estados';
import { diasHasta, estadoPasaporte } from '../../../components/Chips';
import { IPasajeroDetalleResponse } from '../../../lib/responses/pasajeros';
import { formatFecha, plural } from '../../../lib/utils/format';
import { colorTokens } from '../../../theme';
import { ModoPasaporte } from '../components/DialogoPasaporte';

type Props = {
  pasajero: IPasajeroDetalleResponse;
  isEditor: boolean;
  onAccion: (modo: ModoPasaporte) => void;
  /** Fecha del próximo vuelo internacional (o salida) del pasajero, para el aviso */
  limite?: { fecha: string; texto: string } | null;
};

/** P5 */
const TabPasaporte = ({ pasajero, isEditor, onAccion, limite }: Props) => {
  const pas = pasajero.pasaporte;
  if (!pas)
    return (
      <Tarjeta>
        <EstadoVacio
          icono={<BadgeOutlinedIcon sx={{ fontSize: 28 }} />}
          titulo="Todavía no tiene pasaporte cargado"
          texto="Cargalo cuando la familia lo tenga. Sin pasaporte, sus datos figuran como incompletos."
          accion={isEditor && <Button variant="contained" onClick={() => onAccion('cargar')}>Cargar pasaporte</Button>}
        />
      </Tarjeta>
    );

  const estado = estadoPasaporte(pas.fechaVencimiento, limite?.fecha);
  const dias = diasHasta(pas.fechaVencimiento);
  const venceAntes = limite && pas.fechaVencimiento < limite.fecha.slice(0, 10);
  const chip =
    dias < 0 ? (
      <Chip color="error" label="Vencido" />
    ) : estado.nivel === 'vigente' ? (
      <Chip color="success" label="Vigente" />
    ) : (
      <Chip color="warning" label={`Vence en ${plural(dias, 'día')}`} />
    );

  return (
    <Stack gap={3}>
      {(venceAntes || dias < 0) && (
        <Alert severity={dias < 0 ? 'error' : 'warning'}>
          {dias < 0
            ? `El pasaporte venció el ${formatFecha(pas.fechaVencimiento)}. Avisale a la familia para que lo renueve.`
            : `El pasaporte vence el ${formatFecha(pas.fechaVencimiento)}, antes del ${limite!.texto} del ${formatFecha(limite!.fecha)}. Avisale a la familia para que lo renueve.`}
        </Alert>
      )}
      <Tarjeta
        title="Pasaporte"
        extra={chip}
        acciones={
          isEditor && (
            <>
              <Button variant="outlined" onClick={() => onAccion('editar')}>Editar pasaporte</Button>
              <Button variant="contained" onClick={() => onAccion('renovar')}>Cargar pasaporte renovado</Button>
            </>
          )
        }
      >
        <GrillaDatos columnas={4}>
          <Dato label="Número">{pas.numeroPasaporte}</Dato>
          <Dato label="País emisor">{pas.paisEmisor?.pais}</Dato>
          <Dato label="Fecha de emisión">{formatFecha(pas.fechaEmision)}</Dato>
          <Dato label="Fecha de vencimiento" color={estado.nivel === 'vigente' ? undefined : estado.nivel === 'vencido' ? colorTokens.error.main : colorTokens.warning.dark}>
            {formatFecha(pas.fechaVencimiento)}
          </Dato>
        </GrillaDatos>
        <Typography sx={{ fontSize: 12, color: 'text.secondary' }}>
          Al cargar un pasaporte renovado, el actual queda guardado como historial.
        </Typography>
      </Tarjeta>
    </Stack>
  );
};

export default TabPasaporte;

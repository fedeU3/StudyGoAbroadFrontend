import { Box, Button, Chip, Stack, Typography } from '@mui/material';
import { useForm } from 'react-hook-form';
import EncabezadoPagina from '../../components/EncabezadoPagina';
import Tarjeta from '../../components/Tarjeta';
import AvatarIniciales from '../../components/Avatar';
import { CampoTexto, requerido } from '../../components/form/Campos';
import { useAuthContext } from '../../lib/hooks/contextHooks/useAuthContext';
import { useViewContext } from '../../lib/hooks/contextHooks/useViewContext';
import { useCambiarPassword } from '../../lib/hooks/useAuth';
import { mensajeDeError } from '../../lib/utils/errors';

type Form = { passwordActual: string; passwordNueva: string; repetir: string };

/** A4 */
const MiCuenta = () => {
  const { user } = useAuthContext();
  const { notification } = useViewContext();
  const cambiar = useCambiarPassword();
  const { control, handleSubmit, reset, getValues } = useForm<Form>({
    defaultValues: { passwordActual: '', passwordNueva: '', repetir: '' },
  });

  const onSubmit = (data: Form) =>
    cambiar.mutate(
      { passwordActual: data.passwordActual, passwordNueva: data.passwordNueva },
      {
        onSuccess: () => {
          reset();
          notification.show({ content: 'Contraseña actualizada correctamente', severity: 'success' });
        },
        onError: (e) => notification.show({ content: mensajeDeError(e), severity: 'error' }),
      },
    );

  const esEditor = user?.rol === 'EDITOR';

  return (
    <>
      <EncabezadoPagina title="Mi cuenta" subtitle="Tus datos de acceso al sistema." />
      <Tarjeta title="Tu usuario">
        <Stack direction="row" alignItems="center" gap={2}>
          <AvatarIniciales texto={user?.usuario?.[0]?.toUpperCase()} size={56} oscuro />
          <Box>
            <Typography sx={{ fontSize: 20, fontWeight: 700 }}>{user?.usuario}</Typography>
            <Chip
              sx={{ mt: 0.75 }}
              color={esEditor ? 'primary' : 'default'}
              label={esEditor ? 'Editor' : 'Lector'}
            />
          </Box>
        </Stack>
      </Tarjeta>
      <Tarjeta title="Cambiar contraseña" sx={{ maxWidth: 640 }}>
        <Stack component="form" noValidate onSubmit={handleSubmit(onSubmit)} gap={2.5}>
          <CampoTexto
            control={control}
            name="passwordActual"
            label="Contraseña actual"
            type="password"
            required
            autoComplete="current-password"
            rules={{ required: requerido }}
          />
          <CampoTexto
            control={control}
            name="passwordNueva"
            label="Nueva contraseña"
            type="password"
            required
            autoComplete="new-password"
            helperText="Mínimo 8 caracteres."
            rules={{
              required: requerido,
              minLength: { value: 8, message: 'Tiene que tener al menos 8 caracteres.' },
            }}
          />
          <CampoTexto
            control={control}
            name="repetir"
            label="Repetir nueva contraseña"
            type="password"
            required
            autoComplete="new-password"
            rules={{
              required: requerido,
              validate: (v) => v === getValues('passwordNueva') || 'Las contraseñas no coinciden.',
            }}
          />
          <Box>
            <Button type="submit" variant="contained" disabled={cambiar.isPending}>
              Guardar contraseña
            </Button>
          </Box>
        </Stack>
      </Tarjeta>
    </>
  );
};

export default MiCuenta;

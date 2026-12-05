import { useState } from 'react';
import { Alert, Box, Button, Card, IconButton, InputAdornment, Stack, TextField, Typography } from '@mui/material';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import VisibilityOffOutlinedIcon from '@mui/icons-material/VisibilityOffOutlined';
import { useForm } from 'react-hook-form';
import { AxiosError } from 'axios';
import logo from '../../assets/logo.png';
import { useAuthContext } from '../../lib/hooks/contextHooks/useAuthContext';
import { LoginDTO } from '../../lib/dto/auth';
import { mensajeDeError } from '../../lib/utils/errors';
import { colorTokens } from '../../theme';

/** A1 / A2 / M5 */
const Login = () => {
  const { login } = useAuthContext();
  const [verPassword, setVerPassword] = useState(false);
  const [error, setError] = useState<string>();
  const {
    register,
    handleSubmit,
    formState: { isSubmitting, errors },
  } = useForm<LoginDTO>({ defaultValues: { usuario: '', password: '' } });

  const onSubmit = async (data: LoginDTO) => {
    setError(undefined);
    try {
      await login({ usuario: data.usuario.trim(), password: data.password });
    } catch (e) {
      const status = (e as AxiosError).response?.status;
      setError(
        status === 401
          ? 'Usuario o contraseña incorrectos. Revisá los datos e intentá de nuevo.'
          : mensajeDeError(e),
      );
    }
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'grid',
        placeItems: 'center',
        bgcolor: 'background.default',
        p: { xs: 2, sm: 4 },
      }}
    >
      <Card
        component="form"
        noValidate
        onSubmit={handleSubmit(onSubmit)}
        sx={{
          width: '100%',
          maxWidth: 520,
          p: { xs: 3, sm: 6 },
          borderRadius: '12px',
          display: 'flex',
          flexDirection: 'column',
          gap: 3,
        }}
      >
        <Stack alignItems="center" gap={1}>
          <Box component="img" src={logo} alt="StudyGoAbroad" sx={{ width: 104, height: 104 }} />
          <Typography sx={{ fontSize: 26, fontWeight: 700, color: colorTokens.primary.main }}>
            StudyGoAbroad
          </Typography>
          <Typography sx={{ fontSize: 14, color: 'text.secondary' }}>Sistema de gestión interna</Typography>
        </Stack>

        <Box>
          <Typography variant="h1">Ingresar</Typography>
          <Typography sx={{ fontSize: 16, color: 'text.secondary', mt: 1 }}>
            Usá tu usuario y contraseña
          </Typography>
        </Box>

        {error && <Alert severity="error">{error}</Alert>}

        <TextField
          label="Usuario"
          autoComplete="username"
          autoFocus
          error={!!errors.usuario}
          helperText={errors.usuario?.message}
          sx={{ '& .MuiOutlinedInput-input': { py: '18px' } }}
          {...register('usuario', { required: 'Ingresá tu usuario.' })}
        />
        <TextField
          label="Contraseña"
          type={verPassword ? 'text' : 'password'}
          autoComplete="current-password"
          error={!!errors.password}
          helperText={errors.password?.message}
          sx={{ '& .MuiOutlinedInput-input': { py: '18px' } }}
          slotProps={{
            inputLabel: { shrink: true },
            input: {
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton
                    onClick={() => setVerPassword((v) => !v)}
                    edge="end"
                    aria-label={verPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                  >
                    {verPassword ? <VisibilityOffOutlinedIcon /> : <VisibilityOutlinedIcon />}
                  </IconButton>
                </InputAdornment>
              ),
            },
          }}
          {...register('password', { required: 'Ingresá tu contraseña.' })}
        />
        <Button type="submit" variant="contained" size="large" disabled={isSubmitting} sx={{ height: 51 }}>
          {isSubmitting ? 'Ingresando…' : 'Ingresar'}
        </Button>
        <Typography sx={{ fontSize: 14, color: colorTokens.text.muted, textAlign: 'center' }}>
          ¿Olvidaste la contraseña? Pedile a un usuario Editor que la restablezca.
        </Typography>
      </Card>
    </Box>
  );
};

export default Login;

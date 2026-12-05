import { useEffect, useState } from 'react';
import { Box, Button, Radio, Stack, TextField, Typography } from '@mui/material';
import DialogoBase from '../../components/DialogoBase';
import { useEditarUsuario, useRoles } from '../../lib/hooks/useAuth';
import { useViewContext } from '../../lib/hooks/contextHooks/useViewContext';
import { IUsuarioResponse, Rol } from '../../lib/responses/auth';
import { mensajeDeError } from '../../lib/utils/errors';
import { colorTokens } from '../../theme';

const OPCIONES: { rol: Rol; titulo: string; texto: string }[] = [
  { rol: 'EDITOR', titulo: 'Editor', texto: 'Puede ver, cargar, editar y dar de baja' },
  { rol: 'LECTOR', titulo: 'Lector', texto: 'Solo puede ver la información' },
];

/** D2 */
const DialogoUsuario = ({ usuario, onClose }: { usuario: IUsuarioResponse | null; onClose: () => void }) => {
  const { notification } = useViewContext();
  const { roles } = useRoles();
  const editar = useEditarUsuario();
  const [rol, setRol] = useState<Rol>('LECTOR');
  const [password, setPassword] = useState('');
  const [intentado, setIntentado] = useState(false);

  useEffect(() => {
    if (!usuario) return;
    setRol(usuario.rol);
    setPassword('');
    setIntentado(false);
  }, [usuario]);

  const passwordInvalida = password.length > 0 && password.length < 8;

  const guardar = () => {
    setIntentado(true);
    if (!usuario || passwordInvalida) return;
    const idRol = roles.find((r) => r.rol === rol)?.idRol;
    editar.mutate(
      { id: usuario.idUsuario, data: { ...(rol !== usuario.rol && idRol ? { idRol } : {}), ...(password ? { password } : {}) } },
      {
        onSuccess: () => {
          notification.show({ content: 'Usuario actualizado correctamente', severity: 'success' });
          onClose();
        },
        onError: (e) => notification.show({ content: mensajeDeError(e), severity: 'error' }),
      },
    );
  };

  return (
    <DialogoBase
      open={!!usuario}
      onClose={onClose}
      width={560}
      title={`Editar usuario · ${usuario?.usuario ?? ''}`}
      actions={
        <>
          <Button variant="outlined" onClick={onClose}>Cancelar</Button>
          <Button variant="contained" onClick={guardar} disabled={editar.isPending}>Guardar cambios</Button>
        </>
      }
    >
      <Typography sx={{ fontSize: 14, fontWeight: 600 }}>Rol</Typography>
      <Stack gap={1.25} sx={{ mt: -1 }}>
        {OPCIONES.map((o) => (
          <Box key={o.rol} onClick={() => setRol(o.rol)}
            sx={{ display: 'flex', alignItems: 'center', gap: 1, p: '10px 14px 10px 6px', borderRadius: '8px', border: '1px solid', cursor: 'pointer',
              borderColor: rol === o.rol ? 'primary.main' : 'divider', bgcolor: rol === o.rol ? colorTokens.primary.light : '#fff' }}>
            <Radio checked={rol === o.rol} size="small" />
            <Box>
              <Typography sx={{ fontSize: 14, fontWeight: 600 }}>{o.titulo}</Typography>
              <Typography sx={{ fontSize: 13, color: 'text.secondary' }}>{o.texto}</Typography>
            </Box>
          </Box>
        ))}
      </Stack>
      <TextField
        label="Nueva contraseña (opcional)"
        type="password"
        autoComplete="new-password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        error={intentado && passwordInvalida}
        helperText="Mínimo 8 caracteres. Dejalo vacío para no cambiarla."
      />
      <Typography sx={{ fontSize: 12, color: 'text.secondary' }}>Siempre tiene que quedar al menos un usuario con rol Editor.</Typography>
    </DialogoBase>
  );
};

export default DialogoUsuario;

// Piezas compartidas por las hojas impresas (A4)
import { useEffect } from 'react';
import { Box, Button, Stack, Typography } from '@mui/material';
import PrintOutlinedIcon from '@mui/icons-material/PrintOutlined';
import logo from '../../assets/logo.png';
import { EMPRESA } from '../../lib/constants/negocio';
import { colorTokens } from '../../theme';

export const AZUL = colorTokens.primary.main;

/** Barra que no se imprime + dispara la impresión cuando la hoja está lista */
export const BarraImpresion = ({ lista, titulo }: { lista: boolean; titulo: string }) => {
  useEffect(() => {
    document.title = titulo;
    if (!lista) return;
    const t = setTimeout(() => window.print(), 400);
    return () => clearTimeout(t);
  }, [lista, titulo]);
  return (
    <Stack className="no-imprimir" direction="row" justifyContent="center" gap={1.5} sx={{ py: 2 }}>
      <Button variant="contained" startIcon={<PrintOutlinedIcon />} onClick={() => window.print()} disabled={!lista}>
        Imprimir
      </Button>
      <Button variant="outlined" onClick={() => window.close()}>Cerrar</Button>
    </Stack>
  );
};

export const Hoja = ({ children, horizontal }: { children: React.ReactNode; horizontal?: boolean }) => (
  <Box
    className={horizontal ? 'hoja hoja-horizontal' : 'hoja'}
    sx={{
      width: horizontal ? 1123 : 794,
      minHeight: horizontal ? 794 : 1123,
      mx: 'auto',
      mb: 4,
      bgcolor: '#fff',
      boxShadow: '0 4px 24px rgba(0,0,0,0.08)',
      p: '40px 44px',
      display: 'flex',
      flexDirection: 'column',
      gap: 2,
      fontSize: 10,
      color: colorTokens.text.primary,
      '& .MuiTypography-root': { fontSize: 'inherit' },
    }}
  >
    {children}
  </Box>
);

/** Encabezado con logo y datos de la empresa; a la derecha, lo que se pase */
export const Membrete = ({ children }: { children?: React.ReactNode }) => (
  <>
    <Stack direction="row" justifyContent="space-between" alignItems="flex-start" gap={2}>
      <Stack direction="row" gap={1.5} alignItems="center">
        <Box component="img" src={logo} alt="" sx={{ width: 52, height: 52 }} />
        <Box>
          <Typography sx={{ fontSize: '15px !important', fontWeight: 700, color: `${AZUL} !important` }}>{EMPRESA.nombre}</Typography>
          <Typography sx={{ color: `${colorTokens.text.secondary} !important`, mt: 0.25 }}>{EMPRESA.razonSocialCuit}</Typography>
          <Typography sx={{ color: `${colorTokens.text.secondary} !important` }}>{EMPRESA.contacto}</Typography>
        </Box>
      </Stack>
      <Box sx={{ textAlign: 'right' }}>{children}</Box>
    </Stack>
    <Box sx={{ height: 3, bgcolor: colorTokens.accent.main, borderRadius: 2 }} />
  </>
);

export const TituloSeccion = ({ children }: { children: React.ReactNode }) => (
  <Typography sx={{ fontSize: '9px !important', fontWeight: 700, color: `${AZUL} !important`, letterSpacing: '0.08em', textTransform: 'uppercase', mb: 0.75 }}>
    {children}
  </Typography>
);

export const Caja = ({ titulo, children }: { titulo: string; children: React.ReactNode }) => (
  <Box sx={{ border: `1px solid ${colorTokens.page.border}`, borderRadius: '6px', p: 1.5, breakInside: 'avoid' }}>
    <TituloSeccion>{titulo}</TituloSeccion>
    {children}
  </Box>
);

export const ParDato = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <Stack direction="row" gap={1} sx={{ py: 0.25 }}>
    <Typography sx={{ color: `${colorTokens.text.secondary} !important`, minWidth: 110 }}>{label}</Typography>
    <Typography sx={{ fontWeight: 600 }}>{children ?? '—'}</Typography>
  </Stack>
);

/** Tabla impresa con encabezado azul */
export const TablaImpresa = ({
  columnas,
  filas,
  alinear = [],
}: {
  columnas: string[];
  filas: React.ReactNode[][];
  alinear?: ('left' | 'right' | 'center')[];
}) => (
  <Box component="table" sx={{ width: '100%', borderCollapse: 'collapse', breakInside: 'auto' }}>
    <thead>
      <tr>
        {columnas.map((c, i) => (
          <Box component="th" key={c} sx={{ bgcolor: AZUL, color: '#fff', fontSize: 8, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', textAlign: alinear[i] ?? 'left', p: '5px 6px', WebkitPrintColorAdjust: 'exact', printColorAdjust: 'exact' }}>
            {c}
          </Box>
        ))}
      </tr>
    </thead>
    <tbody>
      {filas.map((f, i) => (
        <Box component="tr" key={i} sx={{ breakInside: 'avoid', '&:nth-of-type(even)': { bgcolor: colorTokens.grey[50] } }}>
          {f.map((celda, j) => (
            <Box component="td" key={j} sx={{ p: '5px 6px', borderBottom: `1px solid ${colorTokens.page.borderLight}`, textAlign: alinear[j] ?? 'left', verticalAlign: 'top' }}>
              {celda}
            </Box>
          ))}
        </Box>
      ))}
      {filas.length === 0 && (
        <tr>
          <Box component="td" colSpan={columnas.length} sx={{ p: '6px', color: colorTokens.text.muted }}>Sin datos</Box>
        </tr>
      )}
    </tbody>
  </Box>
);

export const Pie = ({ children }: { children?: React.ReactNode }) => (
  <Stack direction="row" justifyContent="space-between" sx={{ mt: 'auto', pt: 1.5, borderTop: `1px solid ${colorTokens.page.border}`, color: colorTokens.text.muted, fontSize: 8 }}>
    <span>{children}</span>
    <span>Página 1 de 1</span>
  </Stack>
);

export const ChipImpreso = ({ children, fondo, color }: { children: React.ReactNode; fondo: string; color: string }) => (
  <Box component="span" sx={{ display: 'inline-block', px: 1, py: 0.25, borderRadius: 100, bgcolor: fondo, color, fontWeight: 700, fontSize: 8, WebkitPrintColorAdjust: 'exact', printColorAdjust: 'exact' }}>
    {children}
  </Box>
);

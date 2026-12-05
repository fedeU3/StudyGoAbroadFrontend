// ═══════════════════════════════════════════════════════════════
//  StudyGoAbroad · src/theme.ts
//
//  Tokens tomados del Figma "StudyGoAbroad — Preview" (página Componentes).
//  PARA CAMBIAR COLORES: modificá SOLO la sección "TOKENS".
// ═══════════════════════════════════════════════════════════════

import { createTheme } from '@mui/material/styles';
import type {} from '@mui/x-date-pickers/themeAugmentation';

// ───────────────────────────────────────────────────────────────
//  TOKENS DE COLOR
// ───────────────────────────────────────────────────────────────

export const colorTokens = {
  // ── SIDEBAR / APPBAR (azul institucional) ──────────────────
  sidebar: {
    background: '#0D2B5E',
    activeItem: '#1C3F7E',
    activeAccent: '#F49B2C', // borde izquierdo del ítem activo (naranja del logo)
    text: '#FFFFFF',
    itemHoverBg: '#1C3F7E',
    border: '#1C3F7E',
    userText: '#CBD5E1',
    outlinedBorder: '#475569',
  },

  // ── ACENTO (naranja del logo) ──────────────────────────────
  accent: {
    main: '#F49B2C',
  },

  // ── PÁGINA ─────────────────────────────────────────────────
  page: {
    background: '#F8FAFC',
    surface: '#FFFFFF',
    border: '#E2E8F0',
    borderLight: '#F1F5F9',
  },

  // ── TEXTO ──────────────────────────────────────────────────
  text: {
    primary: '#1E293B',
    secondary: '#64748B',
    muted: '#94A3B8',
    disabled: '#CBD5E1',
    strong: '#475569',
    onDark: '#FFFFFF',
  },

  // ── PRIMARY ────────────────────────────────────────────────
  primary: {
    main: '#1A4DA1',
    dark: '#153F85',
    light: '#E8EEF8',
    mid: '#B9CBEA',
    contrast: '#FFFFFF',
  },

  success: {
    main: '#16A34A',
    dark: '#15803D',
    light: '#DCFCE7',
    mid: '#86EFAC',
    bright: '#4ADE80',
    contrast: '#FFFFFF',
  },

  error: {
    main: '#DC2626',
    dark: '#B91C1C',
    light: '#FEE2E2',
    mid: '#FECACA',
    contrast: '#FFFFFF',
  },

  warning: {
    main: '#D97706',
    dark: '#B45309',
    darker: '#92400E',
    light: '#FEF3C7',
    lighter: '#FFFBEB',
    mid: '#FDE68A',
    contrast: '#FFFFFF',
  },

  info: {
    main: '#0284C7',
    dark: '#0369A1',
    light: '#E0F2FE',
    mid: '#BAE6FD',
    contrast: '#FFFFFF',
  },

  grey: {
    50: '#F8FAFC',
    100: '#F1F5F9',
    200: '#E2E8F0',
    300: '#CBD5E1',
    400: '#94A3B8',
    500: '#64748B',
    600: '#475569',
    700: '#334155',
    800: '#1E293B',
    900: '#0F172A',
  },
} as const;

// ───────────────────────────────────────────────────────────────
//  TOKENS DE FORMA Y TIPOGRAFÍA
// ───────────────────────────────────────────────────────────────

export const shapeTokens = {
  borderRadiusSm: '6px',
  borderRadiusMd: '8px',
  borderRadiusLg: '10px',
  borderRadiusXl: '12px',
  borderRadiusPill: '100px',
} as const;

// La fuente se descarga en index.html (Google Fonts).
export const typographyTokens = {
  fontFamily: '"Inter", system-ui, sans-serif',
} as const;

export const fontSizeTokens = {
  xs: '0.75rem', // 12px — ayudas, chips, encabezados de tabla, etiquetas de datos
  sm: '0.8125rem', // 13px — leyendas
  md: '0.875rem', // 14px — texto normal, celdas, botones, inputs
  lg: '1rem', // 16px — título de card / diálogo
  xl: '1.25rem', // 20px — título de sección
  '2xl': '1.5rem', // 24px — título de página
  '3xl': '2rem', // 32px — números grandes
} as const;

export const fontWeightTokens = {
  regular: 400,
  medium: 500,
  semibold: 600,
  bold: 700,
} as const;

// ───────────────────────────────────────────────────────────────
//  MUI THEME — consume los tokens de arriba
// ───────────────────────────────────────────────────────────────

const theme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: colorTokens.primary.main,
      dark: colorTokens.primary.dark,
      light: colorTokens.primary.light,
      contrastText: colorTokens.primary.contrast,
    },
    secondary: {
      main: colorTokens.grey[500],
      dark: colorTokens.grey[600],
      light: colorTokens.grey[100],
      contrastText: colorTokens.text.onDark,
    },
    success: {
      main: colorTokens.success.main,
      dark: colorTokens.success.dark,
      light: colorTokens.success.light,
      contrastText: colorTokens.success.contrast,
    },
    error: {
      main: colorTokens.error.main,
      dark: colorTokens.error.dark,
      light: colorTokens.error.light,
      contrastText: colorTokens.error.contrast,
    },
    warning: {
      main: colorTokens.warning.main,
      dark: colorTokens.warning.dark,
      light: colorTokens.warning.light,
      contrastText: colorTokens.warning.contrast,
    },
    info: {
      main: colorTokens.info.main,
      dark: colorTokens.info.dark,
      light: colorTokens.info.light,
      contrastText: colorTokens.info.contrast,
    },
    grey: colorTokens.grey,
    background: {
      default: colorTokens.page.background,
      paper: colorTokens.page.surface,
    },
    text: {
      primary: colorTokens.text.primary,
      secondary: colorTokens.text.secondary,
      disabled: colorTokens.text.disabled,
    },
    divider: colorTokens.page.border,
  },

  typography: {
    fontFamily: typographyTokens.fontFamily,
    fontWeightLight: fontWeightTokens.regular,
    fontWeightRegular: fontWeightTokens.regular,
    fontWeightMedium: fontWeightTokens.medium,
    fontWeightBold: fontWeightTokens.bold,
    // h1: título del login / bienvenida (32 Bold)
    h1: { fontSize: fontSizeTokens['3xl'], fontWeight: fontWeightTokens.bold, lineHeight: 1.2 },
    // h2: título de página (24 Bold)
    h2: { fontSize: fontSizeTokens['2xl'], fontWeight: fontWeightTokens.bold, lineHeight: 1.25 },
    // h3: título de sección (20 Semi Bold)
    h3: { fontSize: fontSizeTokens.xl, fontWeight: fontWeightTokens.semibold, lineHeight: 1.2 },
    // h4: título de card (16 Semi Bold)
    h4: { fontSize: fontSizeTokens.lg, fontWeight: fontWeightTokens.semibold, lineHeight: 1.2 },
    h5: { fontSize: fontSizeTokens.lg, fontWeight: fontWeightTokens.bold, lineHeight: 1.2 },
    h6: { fontSize: fontSizeTokens.md, fontWeight: fontWeightTokens.semibold, lineHeight: 1.2 },
    subtitle1: { fontSize: fontSizeTokens.lg, fontWeight: fontWeightTokens.regular },
    subtitle2: { fontSize: fontSizeTokens.md, fontWeight: fontWeightTokens.medium },
    body1: { fontSize: fontSizeTokens.md, lineHeight: 1.25 },
    body2: { fontSize: fontSizeTokens.md, lineHeight: 1.25 },
    button: { fontSize: fontSizeTokens.md, fontWeight: fontWeightTokens.semibold },
    caption: { fontSize: fontSizeTokens.xs, lineHeight: 1.25 },
    overline: {
      fontSize: fontSizeTokens.xs,
      fontWeight: fontWeightTokens.semibold,
      lineHeight: 1.25,
      letterSpacing: '0.05em',
    },
  },

  shape: { borderRadius: 8 },

  components: {
    MuiCssBaseline: {
      styleOverrides: `
        body { background-color: ${colorTokens.page.background}; }
        ::-webkit-scrollbar { width: 6px; height: 6px; }
        ::-webkit-scrollbar-track { background: ${colorTokens.grey[100]}; }
        ::-webkit-scrollbar-thumb { background: ${colorTokens.grey[300]}; border-radius: 3px; }
        ::-webkit-scrollbar-thumb:hover { background: ${colorTokens.grey[400]}; }
      `,
    },

    // ── Sidebar ────────────────────────────────────────────
    MuiDrawer: {
      styleOverrides: {
        paper: {
          backgroundColor: colorTokens.sidebar.background,
          color: colorTokens.sidebar.text,
          borderRight: `1px solid ${colorTokens.sidebar.border}`,
          borderRadius: 0,
        },
      },
    },
    MuiListItemIcon: {
      styleOverrides: {
        root: { color: colorTokens.sidebar.text, minWidth: 0 },
      },
    },
    MuiListItemButton: {
      styleOverrides: {
        root: {
          borderRadius: shapeTokens.borderRadiusMd,
          color: colorTokens.sidebar.text,
          padding: '10px 12px',
          gap: '14px',
          minHeight: 40,
          borderLeft: '3px solid transparent',
          '&:hover': { backgroundColor: colorTokens.sidebar.itemHoverBg },
          '&.Mui-selected': {
            backgroundColor: colorTokens.sidebar.activeItem,
            borderLeft: `3px solid ${colorTokens.sidebar.activeAccent}`,
            '& .MuiListItemText-primary': { fontWeight: fontWeightTokens.semibold },
            '&:hover': { backgroundColor: colorTokens.sidebar.activeItem },
          },
        },
      },
    },
    MuiListItemText: {
      styleOverrides: {
        root: { margin: 0 },
        primary: {
          fontSize: fontSizeTokens.md,
          fontWeight: fontWeightTokens.medium,
          color: 'inherit',
        },
      },
    },

    MuiTypography: {
      styleOverrides: {
        root: { color: colorTokens.text.primary },
      },
    },

    // ── Button: Primary / Outlined / Text / Danger ──────────
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: {
          borderRadius: shapeTokens.borderRadiusMd,
          fontWeight: fontWeightTokens.semibold,
          fontSize: fontSizeTokens.md,
          lineHeight: '17px',
          textTransform: 'none' as const,
          whiteSpace: 'nowrap',
          transition: 'all 0.15s ease',
        },
        startIcon: { marginRight: 8, '& > *:nth-of-type(1)': { fontSize: 18 } },
        containedPrimary: {
          backgroundColor: colorTokens.primary.main,
          color: colorTokens.primary.contrast,
          '&:hover': { backgroundColor: colorTokens.primary.dark },
        },
        containedError: {
          backgroundColor: colorTokens.error.main,
          '&:hover': { backgroundColor: colorTokens.error.dark },
        },
        outlined: {
          backgroundColor: colorTokens.page.surface,
          borderColor: colorTokens.page.border,
          color: colorTokens.text.strong,
          padding: '9px 16px',
          '&:hover': {
            backgroundColor: colorTokens.grey[100],
            borderColor: colorTokens.grey[300],
          },
        },
        text: {
          color: colorTokens.text.secondary,
          '&:hover': { backgroundColor: colorTokens.grey[100] },
        },
        textError: { color: colorTokens.error.main },
        sizeSmall: { padding: '4px 12px', fontSize: fontSizeTokens.xs },
        sizeMedium: { padding: '9px 16px' },
        sizeLarge: { padding: '17px 22px', fontSize: fontSizeTokens.md },
      },
    },

    MuiIconButton: {
      styleOverrides: {
        root: {
          borderRadius: shapeTokens.borderRadiusMd,
          color: colorTokens.text.secondary,
          '&:hover': { backgroundColor: colorTokens.grey[100] },
        },
      },
    },

    MuiCard: {
      defaultProps: { elevation: 0 },
      styleOverrides: {
        root: {
          backgroundColor: colorTokens.page.surface,
          color: colorTokens.text.primary,
          borderRadius: shapeTokens.borderRadiusLg,
          border: `1px solid ${colorTokens.page.border}`,
        },
      },
    },

    MuiAppBar: {
      defaultProps: { elevation: 0 },
      styleOverrides: {
        root: {
          backgroundColor: colorTokens.sidebar.background,
          color: colorTokens.sidebar.text,
          border: 'none',
          borderBottom: `1px solid ${colorTokens.sidebar.border}`,
          borderRadius: 0,
          boxShadow: 'none',
          '& .MuiTypography-root': { color: 'inherit' },
        },
      },
    },

    MuiPaper: {
      defaultProps: { elevation: 0 },
      styleOverrides: {
        root: {
          border: `1px solid ${colorTokens.page.border}`,
          borderRadius: shapeTokens.borderRadiusLg,
          backgroundImage: 'none',
        },
      },
    },

    // ── TextField: outlined, 48 px, etiqueta siempre arriba ─
    MuiTextField: {
      defaultProps: {
        fullWidth: true,
        slotProps: { inputLabel: { shrink: true } },
      },
      styleOverrides: {
        root: {
          backgroundColor: colorTokens.page.surface,
          borderRadius: shapeTokens.borderRadiusMd,
          '& .MuiOutlinedInput-root': {
            color: colorTokens.text.primary,
            borderRadius: shapeTokens.borderRadiusMd,
            fontSize: fontSizeTokens.md,
            '& fieldset': { borderColor: colorTokens.grey[300] },
            '&:hover fieldset': { borderColor: colorTokens.grey[400] },
            '&.Mui-focused fieldset': {
              borderColor: colorTokens.primary.main,
              borderWidth: '2px',
            },
            '&.Mui-error fieldset': { borderColor: colorTokens.error.main },
          },
          '& .MuiOutlinedInput-input': { padding: '14px 14px', height: '20px' },
          '& .MuiInputBase-inputSizeSmall': { padding: '10px 14px' },
          '& .MuiInputLabel-root': {
            color: colorTokens.text.secondary,
            '&.Mui-focused': { color: colorTokens.primary.main, fontWeight: fontWeightTokens.medium },
            '&.Mui-error': { color: colorTokens.error.main },
          },
          '& .MuiInputLabel-shrink': { transform: 'translate(14px, -7px) scale(0.857)' },
          '& .MuiFormHelperText-root': {
            marginLeft: 0,
            marginTop: 4,
            fontSize: fontSizeTokens.xs,
            color: colorTokens.text.secondary,
            '&.Mui-error': { color: colorTokens.error.main },
          },
          '& input::placeholder': { color: colorTokens.text.muted, opacity: 1 },
          '& .MuiSvgIcon-root': { color: colorTokens.text.secondary },
        },
      },
    },
    MuiAutocomplete: {
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': { padding: '0 9px 0 0' },
          '& .MuiOutlinedInput-root .MuiAutocomplete-input': { padding: '14px 14px' },
        },
        paper: { boxShadow: '0 8px 24px rgba(0,0,0,0.10)' },
        option: { fontSize: fontSizeTokens.md },
        noOptions: { fontSize: fontSizeTokens.md },
      },
    },

    MuiCheckbox: {
      styleOverrides: {
        root: {
          color: colorTokens.grey[300],
          '&.Mui-checked': { color: colorTokens.primary.main },
        },
      },
    },
    MuiRadio: {
      styleOverrides: {
        root: {
          color: colorTokens.grey[300],
          '&.Mui-checked': { color: colorTokens.primary.main },
        },
      },
    },
    MuiFormControlLabel: {
      styleOverrides: {
        label: { fontSize: fontSizeTokens.md, color: colorTokens.text.primary },
      },
    },

    // ── Tablas ─────────────────────────────────────────────
    MuiTableHead: {
      styleOverrides: {
        root: {
          '& .MuiTableCell-head': {
            backgroundColor: colorTokens.grey[50],
            color: colorTokens.text.muted,
            fontSize: fontSizeTokens.xs,
            fontWeight: fontWeightTokens.semibold,
            textTransform: 'uppercase' as const,
            letterSpacing: '0.05em',
            lineHeight: '15px',
            borderBottom: `1px solid ${colorTokens.page.border}`,
            padding: '10px 16px',
            whiteSpace: 'nowrap',
          },
        },
      },
    },
    MuiTableRow: {
      styleOverrides: {
        root: {
          '&.MuiTableRow-hover:hover': { backgroundColor: colorTokens.grey[50] },
          '& .MuiTableCell-body': {
            borderBottom: `1px solid ${colorTokens.page.borderLight}`,
            fontSize: fontSizeTokens.md,
            lineHeight: '17px',
            padding: '12px 16px',
            color: colorTokens.text.primary,
          },
          '&:last-child .MuiTableCell-body': { borderBottom: 'none' },
        },
      },
    },
    MuiTablePagination: {
      styleOverrides: {
        root: { border: 'none', color: colorTokens.text.secondary },
        toolbar: { paddingLeft: 0, minHeight: 40 },
        selectLabel: { fontSize: fontSizeTokens.md, color: colorTokens.text.secondary },
        displayedRows: { fontSize: fontSizeTokens.md, color: colorTokens.text.secondary },
        select: { fontSize: fontSizeTokens.md },
      },
    },

    // ── Chip: Success / Warning / Error / Info / Primary / Neutral
    MuiChip: {
      defaultProps: { size: 'small' },
      styleOverrides: {
        root: {
          borderRadius: shapeTokens.borderRadiusPill,
          fontSize: fontSizeTokens.xs,
          fontWeight: fontWeightTokens.semibold,
          height: '21px',
          border: 'none',
          backgroundColor: colorTokens.grey[100],
          color: colorTokens.text.strong,
        },
        label: { padding: '0 10px', lineHeight: '15px' },
        labelSmall: { padding: '0 10px' },
        colorSuccess: { backgroundColor: colorTokens.success.light, color: colorTokens.success.main },
        colorError: { backgroundColor: colorTokens.error.light, color: colorTokens.error.main },
        colorWarning: { backgroundColor: colorTokens.warning.light, color: colorTokens.warning.main },
        colorInfo: { backgroundColor: colorTokens.info.light, color: colorTokens.info.main },
        colorPrimary: { backgroundColor: colorTokens.primary.light, color: colorTokens.primary.main },
      },
    },

    // ── Alert: fondo claro + borde, texto 14 Medium ────────
    MuiAlert: {
      styleOverrides: {
        root: {
          borderRadius: shapeTokens.borderRadiusMd,
          fontSize: fontSizeTokens.md,
          fontWeight: fontWeightTokens.medium,
          lineHeight: '20px',
          border: '1px solid transparent',
          padding: '12px 16px',
          alignItems: 'center',
          gap: 10,
        },
        icon: { padding: 0, marginRight: 0, opacity: 1, fontSize: 22 },
        message: { padding: 0 },
        standardSuccess: {
          backgroundColor: colorTokens.success.light,
          color: colorTokens.success.dark,
          borderColor: colorTokens.success.mid,
          '& .MuiAlert-icon': { color: colorTokens.success.main },
        },
        standardError: {
          backgroundColor: colorTokens.error.light,
          color: colorTokens.error.dark,
          borderColor: colorTokens.error.mid,
          '& .MuiAlert-icon': { color: colorTokens.error.main },
        },
        standardWarning: {
          backgroundColor: colorTokens.warning.light,
          color: colorTokens.warning.dark,
          borderColor: colorTokens.warning.mid,
          '& .MuiAlert-icon': { color: colorTokens.warning.main },
        },
        standardInfo: {
          backgroundColor: colorTokens.info.light,
          color: colorTokens.info.dark,
          borderColor: colorTokens.info.mid,
          '& .MuiAlert-icon': { color: colorTokens.info.main },
        },
        filledSuccess: { backgroundColor: colorTokens.success.main },
      },
    },

    MuiDivider: {
      styleOverrides: { root: { borderColor: colorTokens.page.border } },
    },

    MuiTooltip: {
      styleOverrides: {
        tooltip: {
          backgroundColor: 'rgba(97, 97, 97, 0.92)',
          color: '#FFFFFF',
          fontSize: '0.6875rem',
          fontWeight: fontWeightTokens.medium,
          borderRadius: 4,
          padding: '4px 8px',
        },
      },
    },

    // ── Tabs ───────────────────────────────────────────────
    MuiTabs: {
      styleOverrides: {
        root: { minHeight: 44, borderBottom: `1px solid ${colorTokens.page.border}` },
        indicator: { backgroundColor: colorTokens.primary.main, height: '2px' },
      },
    },
    MuiTab: {
      styleOverrides: {
        root: {
          fontSize: fontSizeTokens.md,
          fontWeight: fontWeightTokens.medium,
          textTransform: 'none' as const,
          color: colorTokens.text.secondary,
          minHeight: 44,
          minWidth: 0,
          padding: '12px 20px',
          '&.Mui-selected': { color: colorTokens.primary.main, fontWeight: fontWeightTokens.semibold },
        },
      },
    },

    MuiMenu: {
      styleOverrides: {
        paper: {
          borderRadius: 4,
          boxShadow: '0 8px 24px rgba(0,0,0,0.10)',
          border: `1px solid ${colorTokens.page.border}`,
        },
      },
    },
    MuiMenuItem: {
      styleOverrides: {
        root: {
          fontSize: fontSizeTokens.md,
          minHeight: 36,
          padding: '6px 16px',
          color: colorTokens.text.primary,
          '&:hover': { backgroundColor: colorTokens.grey[100] },
          '&.Mui-selected': {
            backgroundColor: colorTokens.primary.light,
            '&:hover': { backgroundColor: colorTokens.primary.mid },
          },
        },
      },
    },

    // ── Diálogo: título 16 Bold con borde, acciones a la derecha
    MuiDialog: {
      styleOverrides: {
        paper: {
          borderRadius: shapeTokens.borderRadiusXl,
          border: 'none',
          boxShadow: '0 24px 64px rgba(0,0,0,0.12)',
        },
      },
    },
    MuiDialogTitle: {
      styleOverrides: {
        root: {
          fontSize: fontSizeTokens.lg,
          fontWeight: fontWeightTokens.bold,
          lineHeight: '23px',
          color: colorTokens.text.primary,
          borderBottom: `1px solid ${colorTokens.page.border}`,
          padding: '16px 24px',
        },
      },
    },
    MuiDialogContent: {
      styleOverrides: { root: { padding: '24px !important' } },
    },
    MuiDialogActions: {
      styleOverrides: { root: { padding: '0 24px 24px', gap: 12, '& > :not(style) ~ :not(style)': { marginLeft: 0 } } },
    },

    MuiSwitch: {
      styleOverrides: {
        switchBase: {
          '&.Mui-checked': { color: colorTokens.primary.main },
          '&.Mui-checked + .MuiSwitch-track': { backgroundColor: colorTokens.primary.main },
        },
        track: { backgroundColor: colorTokens.grey[300], opacity: 1 },
      },
    },

    MuiSkeleton: {
      defaultProps: { animation: 'wave' },
      styleOverrides: { root: { backgroundColor: colorTokens.grey[100] } },
    },

    MuiLinearProgress: {
      styleOverrides: {
        root: { borderRadius: '100px', backgroundColor: colorTokens.grey[200], height: 8 },
        bar: { borderRadius: '100px' },
      },
    },

    MuiBreadcrumbs: {
      styleOverrides: {
        separator: { marginLeft: 8, marginRight: 8, color: colorTokens.text.muted },
      },
    },

    MuiSnackbarContent: {
      styleOverrides: {
        root: {
          backgroundColor: colorTokens.grey[800],
          borderRadius: shapeTokens.borderRadiusMd,
          fontSize: fontSizeTokens.md,
          fontWeight: fontWeightTokens.medium,
          padding: '4px 12px 4px 16px',
        },
      },
    },
  },
});

export default theme;

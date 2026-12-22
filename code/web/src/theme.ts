import { alpha, createTheme } from '@mui/material/styles';

const primary = '#1f4e79';
const border = '#e3e8ef';

export const theme = createTheme({
  palette: {
    primary: { main: primary, dark: '#153754', light: '#4a78a6' },
    secondary: { main: '#0f766e' },
    success: { main: '#1b7f4d' },
    warning: { main: '#b45309' },
    error: { main: '#c0362c' },
    info: { main: '#2563a8' },
    background: { default: '#f5f7fa', paper: '#ffffff' },
    text: { primary: '#172033', secondary: '#56627a' },
    divider: border,
  },
  shape: { borderRadius: 10 },
  typography: {
    fontFamily: '"Inter", system-ui, -apple-system, "Segoe UI", sans-serif',
    h4: { fontSize: '1.75rem', fontWeight: 700, letterSpacing: '-0.02em' },
    h5: { fontSize: '1.35rem', fontWeight: 700, letterSpacing: '-0.01em' },
    h6: { fontSize: '1.05rem', fontWeight: 600 },
    subtitle1: { fontWeight: 600 },
    button: { textTransform: 'none', fontWeight: 600 },
  },
  components: {
    MuiButton: { defaultProps: { disableElevation: true } },
    MuiTextField: { defaultProps: { fullWidth: true } },
    MuiCard: {
      defaultProps: { variant: 'outlined' },
      styleOverrides: {
        root: { borderColor: border, boxShadow: `0 1px 2px ${alpha('#172033', 0.05)}` },
      },
    },
    MuiTableCell: { styleOverrides: { head: { fontWeight: 600, color: '#56627a' } } },
  },
});

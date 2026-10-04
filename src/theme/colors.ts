export type ThemeName = 'light' | 'dark';

export interface ThemeColors {
  background: string;
  card: string;
  doneSurface: string;
  text: string;
  textMuted: string;
  border: string;
  primary: string;
  primarySoft: string;
  danger: string;
  success: string;
  successSoft: string;
  warning: string;
  onPrimary: string;
}

export const lightColors: ThemeColors = {
  background: '#F6F5FB',
  card: '#FFFFFF',
  doneSurface: '#EEF8F2',
  text: '#1F1D2B',
  textMuted: '#7A7790',
  border: '#E7E5F0',
  primary: '#6C5CE7',
  primarySoft: '#EFEDFD',
  danger: '#E5484D',
  success: '#2FB170',
  successSoft: '#E6F6EE',
  warning: '#F5A524',
  onPrimary: '#FFFFFF',
};

export const darkColors: ThemeColors = {
  background: '#14131C',
  card: '#1E1D29',
  doneSurface: '#1B2A23',
  text: '#F3F2FA',
  textMuted: '#9C99B3',
  border: '#2E2D3D',
  primary: '#8B7CF6',
  primarySoft: '#2A2745',
  danger: '#FF6B70',
  success: '#4CD08A',
  successSoft: '#1B2F26',
  warning: '#FFC04D',
  onPrimary: '#14131C',
};

export const themes: Record<ThemeName, ThemeColors> = {
  light: lightColors,
  dark: darkColors,
};

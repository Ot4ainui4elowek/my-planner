export type ThemeName = 'light' | 'dark';

export interface ThemeColors {
  background: string;
  card: string;
  doneSurface: string;
  text: string;
  textMuted: string;
  border: string;
  primary: string;
  danger: string;
  success: string;
  warning: string;
  onPrimary: string;
}

export const lightColors: ThemeColors = {
  background: '#f2f3f7',
  card: '#ffffff',
  doneSurface: '#e3f5ea',
  text: '#1b1b1f',
  textMuted: '#5c5c66',
  border: '#d0d0d8',
  primary: '#3b5bdb',
  danger: '#d64545',
  success: '#2e9e5b',
  warning: '#e0a100',
  onPrimary: '#ffffff',
};

export const darkColors: ThemeColors = {
  background: '#121317',
  card: '#1e2027',
  doneSurface: '#1c2e24',
  text: '#f1f1f4',
  textMuted: '#a0a0ac',
  border: '#3a3d48',
  primary: '#748ffc',
  danger: '#ff6b6b',
  success: '#51cf66',
  warning: '#fcc419',
  onPrimary: '#121317',
};

export const themes: Record<ThemeName, ThemeColors> = {
  light: lightColors,
  dark: darkColors,
};

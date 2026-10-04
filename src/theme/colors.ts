export type ThemeName = 'light' | 'dark';

export interface ThemeColors {
  background: string;
  card: string;
  surface: string;
  doneSurface: string;
  text: string;
  textMuted: string;
  border: string;
  ring: string;
  primary: string;
  primarySoft: string;
  danger: string;
  success: string;
  successSoft: string;
  warning: string;
  onPrimary: string;
}

export const lightColors: ThemeColors = {
  background: '#FFFFFF',
  card: '#FFFFFF',
  surface: '#F5F5F5',
  doneSurface: '#F4FAF5',
  text: '#202020',
  textMuted: '#808080',
  border: '#EDEDED',
  ring: '#B8B8B8',
  primary: '#DB4035',
  primarySoft: '#FDECEA',
  danger: '#D1453B',
  success: '#299438',
  successSoft: '#EAF6EC',
  warning: '#EB8909',
  onPrimary: '#FFFFFF',
};

export const darkColors: ThemeColors = {
  background: '#1E1E1E',
  card: '#262626',
  surface: '#2C2C2C',
  doneSurface: '#222A24',
  text: '#F2F2F2',
  textMuted: '#9A9A9A',
  border: '#333333',
  ring: '#6B6B6B',
  primary: '#FF7066',
  primarySoft: '#3A2523',
  danger: '#FF7066',
  success: '#5AC46A',
  successSoft: '#1F2E22',
  warning: '#F5A524',
  onPrimary: '#1E1E1E',
};

export const themes: Record<ThemeName, ThemeColors> = {
  light: lightColors,
  dark: darkColors,
};

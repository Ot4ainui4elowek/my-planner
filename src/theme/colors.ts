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
  /** Контрастная «чернильная» плашка: прогресс, снэкбар. */
  hero: string;
  onHero: string;
  onHeroMuted: string;
  heroAccent: string;
}

export const lightColors: ThemeColors = {
  background: '#F3F4F7',
  card: '#FFFFFF',
  surface: '#E9EBF0',
  doneSurface: '#F6F8F7',
  text: '#0E1120',
  textMuted: '#686E82',
  border: '#E0E3EA',
  ring: '#B3B8C6',
  primary: '#3651F5',
  primarySoft: '#E7EBFF',
  danger: '#E0393F',
  success: '#17945C',
  successSoft: '#E1F4EA',
  warning: '#D9850A',
  onPrimary: '#FFFFFF',
  hero: '#0E1120',
  onHero: '#FFFFFF',
  onHeroMuted: '#9197AD',
  heroAccent: '#B4F05E',
};

export const darkColors: ThemeColors = {
  background: '#0A0C11',
  card: '#13161E',
  surface: '#1A1E28',
  doneSurface: '#10141A',
  text: '#ECEEF4',
  textMuted: '#868C9E',
  border: '#232835',
  ring: '#4A5062',
  primary: '#7D93FF',
  primarySoft: '#1B2242',
  danger: '#FF6268',
  success: '#3CD48A',
  successSoft: '#11261B',
  warning: '#FFB224',
  onPrimary: '#0A0C11',
  hero: '#171C33',
  onHero: '#ECEEF4',
  onHeroMuted: '#8E95B4',
  heroAccent: '#B4F05E',
};

export const themes: Record<ThemeName, ThemeColors> = {
  light: lightColors,
  dark: darkColors,
};

import { TextStyle } from 'react-native';

export const typo = {
  display: { fontSize: 32, fontWeight: '800', letterSpacing: -0.8 },
  title: { fontSize: 20, fontWeight: '800', letterSpacing: -0.3 },
  body: { fontSize: 15 },
  bodyStrong: { fontSize: 15, fontWeight: '600' },
  meta: { fontSize: 12 },
  /** Подпись-«оверлайн»: секции, поля формы. */
  label: { fontSize: 11, fontWeight: '700', letterSpacing: 1.1, textTransform: 'uppercase' },
} satisfies Record<string, TextStyle>;

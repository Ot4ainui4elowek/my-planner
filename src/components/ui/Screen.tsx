import { ReactNode } from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../../context/ThemeContext';
import { spacing } from '../../theme/spacing';

interface ScreenInputs {
  children: ReactNode;
  scrollable?: boolean;
}

export function Screen({ children, scrollable = false }: ScreenInputs) {
  const { colors } = useTheme();
  return (
    <SafeAreaView edges={['bottom', 'left', 'right']} style={[sheet.root, { backgroundColor: colors.background }]}>
      {scrollable ? (
        <ScrollView contentContainerStyle={sheet.padded} keyboardShouldPersistTaps="handled">
          {children}
        </ScrollView>
      ) : (
        children
      )}
    </SafeAreaView>
  );
}

const sheet = StyleSheet.create({
  root: { flex: 1 },
  padded: { padding: spacing.md, gap: spacing.sm + 4, paddingBottom: spacing.xl },
});

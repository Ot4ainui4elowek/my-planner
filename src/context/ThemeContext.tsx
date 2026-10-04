import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { loadTheme, saveTheme } from '../storage/storage';
import { lightColors, ThemeColors, ThemeName, themes } from '../theme/colors';

interface ThemeContextShape {
  themeName: ThemeName;
  colors: ThemeColors;
  selectTheme: (next: ThemeName) => void;
}

const ThemeContext = createContext<ThemeContextShape | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [themeName, setThemeName] = useState<ThemeName>('light');
  const [isRestored, setRestored] = useState(false);

  useEffect(() => {
    let isAborted = false;
    loadTheme().then((restored) => {
      if (isAborted) return;
      if (restored) setThemeName(restored);
      setRestored(true);
    });
    return () => {
      isAborted = true;
    };
  }, []);

  const selectTheme = useCallback((next: ThemeName) => {
    setThemeName(next);
    void saveTheme(next);
  }, []);

  const exposed = useMemo(
    () => ({ themeName, colors: themes[themeName], selectTheme }),
    [themeName, selectTheme],
  );

  if (!isRestored) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: lightColors.background }}>
        <ActivityIndicator size="large" color={lightColors.primary} />
      </View>
    );
  }

  return <ThemeContext.Provider value={exposed}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextShape {
  const context = useContext(ThemeContext);
  if (!context) throw new Error('useTheme должен вызываться внутри ThemeProvider');
  return context;
}

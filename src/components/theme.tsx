/**
 * Hell-/Dunkelmodus.
 * - Standard: folgt dem Handy ("System"). In den Einstellungen kann man fest hell oder dunkel wählen.
 * - Die Wahl wird auf dem Gerät gespeichert (AsyncStorage).
 *
 * In Screens:
 *   const c = useColors();                        // Farben für Inline-Styles
 *   const useStyles = createStyles((c) => ({...})); // statt StyleSheet.create, ausserhalb der Komponente
 *   const styles = useStyles();                   // in der Komponente
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { StyleSheet, useColorScheme, type ImageStyle, type TextStyle, type ViewStyle } from 'react-native';

import { DarkColors, LightColors, type ColorPalette } from '@/constants/theme';

export type ThemeMode = 'system' | 'light' | 'dark';

const STORAGE_KEY = 'bzz.themeMode';

type ThemeValue = {
  mode: ThemeMode;
  isDark: boolean;
  colors: ColorPalette;
  setMode: (mode: ThemeMode) => void;
};

const ThemeContext = createContext<ThemeValue | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const system = useColorScheme();
  const [mode, setModeState] = useState<ThemeMode>('system');

  // Gespeicherte Wahl beim Start laden
  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((value) => {
        if (value === 'light' || value === 'dark' || value === 'system') setModeState(value);
      })
      .catch(() => {});
  }, []);

  const setMode = useCallback((next: ThemeMode) => {
    setModeState(next);
    AsyncStorage.setItem(STORAGE_KEY, next).catch(() => {});
  }, []);

  const isDark = mode === 'dark' || (mode === 'system' && system === 'dark');
  const value = useMemo<ThemeValue>(
    () => ({ mode, isDark, colors: isDark ? DarkColors : LightColors, setMode }),
    [mode, isDark, setMode],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme muss innerhalb von <ThemeProvider> verwendet werden.');
  return ctx;
}

/** Aktuelle Farben (hell oder dunkel). */
export function useColors() {
  return useTheme().colors;
}

type NamedStyles<T> = { [P in keyof T]: ViewStyle | TextStyle | ImageStyle };

/**
 * Wie StyleSheet.create, aber mit den aktuellen Farben.
 * Die Styles werden pro Farbschema nur einmal erzeugt.
 */
export function createStyles<T extends NamedStyles<T>>(factory: (c: ColorPalette) => T & NamedStyles<T>) {
  const cache = new Map<ColorPalette, T>();
  return function useStyles(): T {
    const colors = useColors();
    let styles = cache.get(colors);
    if (!styles) {
      styles = StyleSheet.create(factory(colors)) as T;
      cache.set(colors, styles);
    }
    return styles;
  };
}

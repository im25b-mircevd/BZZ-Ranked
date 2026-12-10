/**
 * Wurzel-Layout: lädt die Schriften (Inter, Nunito) und legt einen Stack über die App.
 * - index: leitet zum Login weiter
 * - login: Anmeldung
 * - (tabs): die 6 Haupt-Tabs
 * - hausaufgabe/[id]: Detail als Pop-up über den Tabs (durchsichtiger Hintergrund)
 * - einstellungen, datenschutz: Unterseiten aus dem Menü
 * - lehrer/aufgabe: Lehrperson erstellt/ändert eine Hausaufgabe
 * - lehrer/[id]: Lehrperson sieht, wer abgegeben hat, und bestätigt Abgaben
 * - lehrer/klasse, lehrer/schueler: Klassenübersicht mit Punkten, Rang und Stand pro Person
 * - lehrer/bestaetigen: alles, was noch bestätigt werden muss (Abgaben und Quests)
 * - quest/[id] (Pop-up), quest/kaggle: Quests annehmen, Abschluss melden, Kaggle verknüpfen
 * - profil: Profil anlegen (erster Start) / bearbeiten
 * Ausserdem: Hell-/Dunkelmodus (ThemeProvider) und Push-Nachrichten (Tippen öffnet die Hausaufgabe).
 */
import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
  Inter_800ExtraBold,
  Inter_900Black,
  useFonts,
} from '@expo-google-fonts/inter';
import { Nunito_800ExtraBold, Nunito_900Black } from '@expo-google-fonts/nunito';
import { router, Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';

import { ThemeProvider, useTheme } from '@/components/theme';
import { AppDataProvider } from '@/data/app-data';
import { onNotificationTap, setupNotificationHandler } from '@/lib/push';

// Splash-Screen bleibt sichtbar, bis die Schriften geladen sind.
SplashScreen.preventAutoHideAsync();
setupNotificationHandler();

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
    Inter_800ExtraBold,
    Inter_900Black,
    Nunito_800ExtraBold,
    Nunito_900Black,
  });

  useEffect(() => {
    if (fontsLoaded || fontError) SplashScreen.hideAsync();
  }, [fontsLoaded, fontError]);

  // Ohne Schriften nichts anzeigen (sonst springt das Layout). Bei Fehler mit Systemschrift weiter.
  if (!fontsLoaded && !fontError) return null;

  return (
    <ThemeProvider>
      <AppDataProvider>
        <AppStack />
      </AppDataProvider>
    </ThemeProvider>
  );
}

function AppStack() {
  const { isDark, colors } = useTheme();

  // Tippen auf eine Push-Nachricht öffnet die Hausaufgabe
  useEffect(() => onNotificationTap((id) => router.push({ pathname: '/hausaufgabe/[id]', params: { id } })), []);

  return (
    <>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="login" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen
          name="hausaufgabe/[id]"
          options={{ presentation: 'transparentModal', animation: 'fade', contentStyle: { backgroundColor: 'transparent' } }}
        />
        <Stack.Screen name="einstellungen" />
        <Stack.Screen name="datenschutz" />
        <Stack.Screen
          name="quest/[id]"
          options={{ presentation: 'transparentModal', animation: 'fade', contentStyle: { backgroundColor: 'transparent' } }}
        />
        <Stack.Screen name="quest/kaggle" />
        <Stack.Screen name="profil" />
        <Stack.Screen name="lehrer/aufgabe" />
        <Stack.Screen name="lehrer/klasse" />
        <Stack.Screen name="lehrer/schueler" />
        <Stack.Screen name="lehrer/bestaetigen" />
        <Stack.Screen name="lehrer/[id]" />
      </Stack>
    </>
  );
}

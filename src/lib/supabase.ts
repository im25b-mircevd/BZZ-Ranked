/**
 * Verbindung zu Supabase (Datenbank + Login).
 * URL und Publishable Key kommen aus der Datei .env (EXPO_PUBLIC_…).
 * Die Sitzung wird auf dem Gerät gespeichert, damit man nach dem Neustart eingeloggt bleibt.
 */
import 'react-native-url-polyfill/auto';

import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';
import { AppState, Platform } from 'react-native';

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

if (!supabaseUrl || !supabaseKey) {
  throw new Error('Supabase-Konfiguration fehlt: .env mit EXPO_PUBLIC_SUPABASE_URL und EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY anlegen.');
}

export const supabase = createClient(supabaseUrl, supabaseKey, {
  auth: {
    // Im Browser speichert Supabase selbst im localStorage; auf dem Handy in AsyncStorage.
    ...(Platform.OS !== 'web' ? { storage: AsyncStorage } : {}),
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});

// Auf dem Handy: Token nur erneuern, solange die App im Vordergrund ist (Empfehlung von Supabase).
if (Platform.OS !== 'web') {
  AppState.addEventListener('change', (state) => {
    if (state === 'active') supabase.auth.startAutoRefresh();
    else supabase.auth.stopAutoRefresh();
  });
}

/**
 * Übersetzt Fehler aus Supabase in verständliche deutsche Meldungen.
 * Die Codes in GROSSBUCHSTABEN kommen aus unseren Datenbank-Funktionen (supabase/schema.sql).
 */
export function errorMessage(error: unknown): string {
  const text = error instanceof Error ? error.message : typeof error === 'object' && error && 'message' in error ? String((error as { message: unknown }).message) : String(error);
  if (text.includes('EMAIL_NOT_ALLOWED') || text.includes('Database error saving new user')) {
    return 'Diese E-Mail ist nicht für BZZ Ranked freigeschaltet.';
  }
  if (text.includes('ALREADY_SUBMITTED')) return 'Diese Hausaufgabe hast du schon abgegeben.';
  if (text.includes('FILE_REQUIRED')) return 'Bitte zuerst eine Datei hochladen.';
  if (text.includes('NOT_ENOUGH_POINTS')) return 'Du hast nicht genug Punkte.';
  if (text.includes('ALREADY_OWNED')) return 'Diese Belohnung gehört dir schon.';
  if (text.includes('NOT_PENDING')) return 'Das geht nur, solange die Abgabe noch nicht bestätigt ist.';
  if (text.includes('FILE_TOO_LARGE') || text.toLowerCase().includes('maximum allowed size') || text.toLowerCase().includes('payload too large')) {
    return 'Die Datei ist zu gross (max. 10 MB).';
  }
  if (text.includes('FILE_TYPE') || text.toLowerCase().includes('mime type')) {
    return 'Dieses Dateiformat ist nicht erlaubt (PDF, Word, PowerPoint, Excel, Text, ZIP oder Bild).';
  }
  if (text.includes('FILE_NOT_FOUND') || text.toLowerCase().includes('object not found')) return 'Die Datei wurde nicht gefunden.';
  if (text.includes('HOMEWORK_NOT_FOUND')) return 'Diese Hausaufgabe gibt es nicht (mehr) für deine Klasse.';
  if (text.includes('ALREADY_ACCEPTED')) return 'Diese Quest hast du schon angenommen.';
  if (text.includes('QUEST_NOT_ACTIVE')) return 'Diese Quest ist nicht aktiv.';
  if (text.includes('PROOF_REQUIRED')) return 'Bitte einen Link als Nachweis eingeben (beginnt mit https://).';
  if (text.includes('NOT_KAGGLE')) return 'Bitte einen Kaggle-Link eingeben (https://www.kaggle.com/…).';
  if (text.includes('TITLE_REQUIRED')) return 'Bitte einen Titel eingeben.';
  if (text.includes('ESTIMATE_MISSING')) return 'Die XP konnten nicht berechnet werden. Bitte nochmal „XP mit KI schätzen“ tippen.';
  if (text.includes('NOT_TEACHER')) return 'Das dürfen nur Lehrpersonen.';
  const lower = text.toLowerCase();
  if (lower.includes('rate limit')) return 'Zu viele Versuche oder Mails. Bitte warte etwas und versuch es nochmal.';
  if (lower.includes('email not confirmed')) {
    return 'Deine E-Mail ist noch nicht bestätigt. Klick zuerst auf den Link in der Mail.';
  }
  if (lower.includes('invalid login credentials')) {
    return 'E-Mail oder Passwort falsch. Noch kein Konto? Tippe auf „Konto erstellen“.';
  }
  if (lower.includes('already registered')) return 'Für diese E-Mail gibt es schon ein Konto. Bitte anmelden.';
  if (lower.includes('password')) return 'Das Passwort ist zu kurz oder zu schwach (mind. 6 Zeichen).';
  if (lower.includes('expired') || lower.includes('invalid')) {
    return 'Der Code ist falsch oder abgelaufen.';
  }
  if (text.toLowerCase().includes('network') || text.toLowerCase().includes('fetch')) {
    return 'Keine Verbindung zum Server. Bitte Internet prüfen.';
  }
  return 'Etwas ist schiefgelaufen. Bitte versuch es nochmal.';
}

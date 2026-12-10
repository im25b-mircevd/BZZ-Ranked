# 004 – Expo-Grundgerüst mit Testdaten
**Datum:** 2026-11-26
**Status:** teilweise ersetzt (03.12.2026) – Testdaten durch Supabase ersetzt ([[Supabase-Einrichtung]], [[006 – Login mit Klassen-E-Mails statt Microsoft]]); `src/data/progress.ts` gelöscht, `src/data/mock.ts` enthält nur noch feste Inhalte

## Kontext
Das Team will zuerst eine Handy-App. Supabase-Projekt und BZZ-Login sind noch nicht geklärt, Sprint 1 soll trotzdem starten können.

## Entscheidung
- Expo SDK 58 (React Native 0.88, TypeScript) im Repo-Root, Code in `src/`.
- Navigation mit Expo Router: Stack für Login/Modal/Unterseiten, JS-Tabs (`expo-router/js-tabs`) für die 6 Tabs aus Figma.
- Icons: `@expo/vector-icons` (Ionicons) – laufen auf iOS, Android und Web gleich.
- Alle Screens aus dem Figma-Prototyp als klickbare Version mit **Testdaten** (`src/data/mock.ts`).
- XP/Abgaben in einem kleinen Speicher-Zustand (`src/data/progress.ts`) – geht beim Neustart verloren.
- Farben/Abstände zentral in `src/constants/theme.ts`.
- Stellen für Sprint 1 sind im Code mit `TODO Sprint 1 (DevX)` markiert.

## Alternativen
- Erst Backend, dann UI – Team hätte bis zur Supabase-Klärung nichts zum Testen.
- Native Tabs (`expo-router/native-tabs`) – sehen je Plattform anders aus, weniger nah am Figma-Design.

## Folgen
- App läuft sofort in Expo Go und im Browser.
- Datei-Upload ist simuliert, Benachrichtigungen fehlen noch – kommen in Sprint 1.
- Wenn Supabase steht, werden `mock.ts` und `progress.ts` durch Datenbank-Aufrufe ersetzt.

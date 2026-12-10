# 003 – Mobile-App mit React Native (Expo) und Supabase
**Datum:** 2026-11-26
**Status:** umgesetzt (03.12.2026) – Bestätigung durch das Team noch offen

## Kontext
Als Erstes soll eine Handy-App entstehen. Sprint 1 braucht: Registrierung/Login, Profil, Hausaufgaben-Liste, Datei-Upload, Erledigt-Markieren mit XP, Level, Push-Benachrichtigung vor Abgabefrist. Team: 3 Lernende, kurzer Sprint, iOS und Android sollen laufen.

## Entscheidung (Vorschlag)
- **App:** React Native mit **Expo**, Sprache **TypeScript**, Navigation mit Expo Router.
- **Backend:** **Supabase** (PostgreSQL-Datenbank, Auth, Storage für Datei-Uploads). Logik für XP/Level als Datenbank-Funktionen bzw. Regeln (Row Level Security), damit Punkte nicht manipuliert werden können.
- **Benachrichtigungen:** expo-notifications (lokal geplante Erinnerung vor der Frist; später Push).
- **Testen:** Expo Go auf dem eigenen Handy – iOS ohne Mac möglich.

## Alternativen
- **Flutter (Dart):** sehr gut, aber neue Sprache für das Team.
- **Kotlin/Swift nativ:** zwei Codebasen bzw. nur eine Plattform – zu viel Aufwand.
- **Firebase statt Supabase:** ebenfalls möglich; Supabase gewählt wegen SQL-Datenbank (Ranglisten, Filter nach Jahrgang einfacher) und Open Source.

## Folgen
- Eine Codebasis für iOS und Android.
- JavaScript/TypeScript-Wissen ist auch fürs Web nutzbar (spätere Web-Version möglich).
- BZZ-Login (Microsoft) kann später über Supabase-OAuth (Azure) angebunden werden; für Sprint 1 E-Mail/Passwort mit Testdaten – abhängig von PO-Entscheid.

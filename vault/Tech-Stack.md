# Tech-Stack

**Status:** umgesetzt (09.12.2026) – Bestätigung durch das Team noch offen, siehe [[003 – Mobile-App mit React Native (Expo) und Supabase]]

| Bereich | Wahl |
|---|---|
| Sprache | TypeScript |
| Mobile-Framework | React Native + Expo (Expo Router) – derselbe Code läuft auch als **Web-App** |
| Backend / DB | Supabase (PostgreSQL), Projekt `hprcjfrptslvzxdennrd`, Region EU |
| Auth | Supabase Auth – **Code per E-Mail**, nur Klassen-E-Mails ([[006 – Login mit Klassen-E-Mails statt Microsoft]]) |
| Mail-Versand | **Brevo** (SMTP), Absender „BZZ Ranked <caib@bzz.ch>“ |
| XP / Punkte | nur auf dem Server: Lehrperson bestätigt (`review_submission` / `review_quest` → `award_xp`), Kauf über `buy_reward`; Kaggle-XP von der Edge Function ([[011 – Kaggle-XP berechnet nur der Server]]) |
| Datei-Upload | Supabase Storage (Bucket `dateien`, nicht öffentlich) + expo-document-picker – PDF, Office, Text, ZIP, Bilder, max. 10 MB |
| Benachrichtigungen | expo-notifications + Expo-Push-Dienst, Versand per Datenbank-Trigger (`pg_net`) – braucht EAS-Projekt-ID ([[009 – Push-Nachricht bei neuer Hausaufgabe]]) |
| Dunkelmodus | eigener ThemeProvider, Farben in `src/constants/theme.ts` ([[008 – Dunkelmodus mit eigener Farbpalette]]) |
| Rollen | Schüler/in und Lehrperson (`role` in der Datenbank) ([[007 – Lehrpersonen verwalten Hausaufgaben in der App]]) |
| Testen auf Handy | Expo Go (iPhone). Android Studio nur nötig für Android-Emulator oder Android-Development-Build (Push auf Android) – siehe [[Protokoll/2026-12-09]] |
| Navigation | Expo Router (Stack + JS-Tabs) |
| Icons & Bilder | Original-Dateien aus Figma (`assets/`), angezeigt mit expo-image |
| Schriften | Inter + Nunito (@expo-google-fonts) |
| Web-Hosting | offen – Vorschlag Vercel (Kollege nutzt es) |
| Version | Expo SDK 58, React Native 0.88, TypeScript 6, supabase-js 2.120 |

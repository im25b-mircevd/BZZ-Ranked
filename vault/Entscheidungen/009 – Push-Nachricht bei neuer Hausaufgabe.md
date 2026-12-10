# 009 – Push-Nachricht bei neuer Hausaufgabe
**Datum:** 2026-12-09
**Status:** angenommen, **noch nicht auf dem Handy getestet**

## Kontext
Wenn eine Lehrperson eine Hausaufgabe postet, sollen die betroffenen Schüler/innen sofort eine Nachricht aufs Handy bekommen (ausdrücklicher Wunsch von Brian).

## Entscheidung
- App (`src/lib/push.ts`, `expo-notifications`): fragt nach Erlaubnis, holt das **Expo-Push-Token** und speichert es über `save_push_token` in der Tabelle `push_tokens`. Beim Abmelden / Ausschalten wird es entfernt.
- Versand in der **Datenbank**: Trigger `notify_new_homework` schickt beim Erstellen einer Aufgabe über `pg_net` an `https://exp.host/--/api/v2/push/send` – an alle Schüler/innen der gewählten Klassen. Kein Server und kein geheimer Schlüssel nötig.
- Tippen auf die Nachricht öffnet die Hausaufgabe.

## Einschränkungen / offen
- Braucht eine **EAS-Projekt-ID** (`npx.cmd eas-cli@latest init` → `app.json` `extra.eas.projectId`) – noch nicht gemacht (legt ein Projekt im Expo-Konto an).
- **Expo Go auf Android** kann seit SDK 53 keine Push-Nachrichten → Development Build nötig. iPhone in Expo Go: laut Doku nicht eindeutig, muss getestet werden.
- Im Browser (Web-Version) gibt es keine Push-Nachrichten.
- Nur beim **Erstellen**, nicht beim Ändern einer Aufgabe.

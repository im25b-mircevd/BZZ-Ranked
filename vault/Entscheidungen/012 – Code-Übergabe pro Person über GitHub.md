# 012 – Code-Übergabe pro Person über GitHub
**Datum:** 2026-12-10
**Status:** angenommen (Entscheid Brian)

## Kontext
Der ganze Code entstand bisher bei Brian (mit KI) und wurde als ZIP geteilt. Laut Trello sind die Karten aber den Entwicklern zugeteilt. Rollen: Brian = Scrum Master, David Mircev = Product Owner, Albrecht und Louis Schreiber = Entwickler. Jede Person soll ihren Teil selbst ins GitHub-Repo `im25b-mircevd/BZZ-Ranked` bringen.

## Entscheidung
- Code-Karten gehen nur an die zwei Entwickler. Die Karten von David und Brian werden auf Albrecht und Louis verteilt.
  - **Albrecht:** Hausaufgaben-Liste ansehen, Aufgabe als erledigt markieren, Level aufsteigen, Benachrichtigung vor Abgabefrist, Lehrperson lädt Hausaufgabe hoch, KI berechnet XP, Lehrperson bestätigt Erledigung.
  - **Louis:** Registrierung, Profil erstellen, Datei hochladen, Quest annehmen, Quest durchsuchen, Kaggle-Aufgabe verknüpfen, Lehrpersonen Interface erstellen.
- **Brian** committet zuerst das **Grundgerüst**: Expo-Setup, Design, Icons/Bilder, gemeinsame Dateien (`app-data.tsx`, `ui.tsx`, `supabase.ts`, …), `supabase/schema.sql`, die übrigen Tab-Seiten, Vault.
- Reihenfolge: **Brian → Albrecht → Louis**. Erst nach allen drei Commits startet die App wieder vollständig (die Dateien importieren sich gegenseitig).
- Anleitung im Ordner `uebergabe/` (nur im ZIP): `README.md` + eine Datei pro Person mit genauer Datei-Liste. Jede Person klont das Repo in einen neuen Ordner und kopiert nur ihre Dateien hinein – unverändert.
- `.env` (Supabase-URL + Publishable Key) und `uebergabe/` kommen nicht ins Repo (`.gitignore`), die `.env` wird per ZIP weitergegeben.

## Alternativen
- Alles in einem Commit von Brian – auf GitHub wäre nicht sichtbar, wer welche Karte hat.
- Karten wie in Trello auch an PO/Scrum Master – passt nicht zu den Scrum-Rollen.
- Jeder Commit lauffähig machen – nicht möglich ohne Code umzubauen, weil sich die Teile gegenseitig brauchen.

## Folgen
- Die Zuteilung im Repo entspricht nicht ganz Trello: Karten von David/Brian sind umverteilt → Trello-Karten ggf. anpassen.
- Zwischen den Commits ist `main` auf GitHub kurz nicht lauffähig.
- Serverseitige Teile (Funktionen in `schema.sql`) sind im Grundgerüst, nicht bei den Entwicklern.

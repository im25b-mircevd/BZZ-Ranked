# Projekt-Übersicht

**Name:** BZZ Ranked – *„Lern dich nach oben.“*
**Team (Trello, Stand 10.12.2026):** Brian Cai (Scrum Master) · David Mircev (Product Owner) · Albrecht (Entwickler) · Louis Schreiber (Entwickler). Früher notiert: Matthieu · David · Telmo – Namen aus den ersten Unterlagen, evtl. veraltet.
**Kontext:** Schulprojekt BZZ, Klasse IM25b. UX-Teil in M322 (Präsentation, Figma-Prototyp V2), Umsetzung im SCRUM-Modul M426.
**Status (10.12.2026):** Sprint-1- und Sprint-2-Funktionen gebaut und im Browser getestet (Login per Code, Hausaufgaben mit Datei-Upload, Bestätigung durch Lehrperson, XP, Quests, Shop, Rangliste, Erinnerungen, Lehrer-Seiten); offen: Push und Tests auf dem Handy, echter Lehrer-Login – siehe [[Sprint 1]] und [[App-Struktur]]

## Problem
Zielgruppe: Lernende (Persona [[Personas/Emma Brooks|Emma, 17]]).
- Hausaufgaben sind über verschiedene Orte verteilt.
- Gaming & Social Media lenken ab.
- Unerledigte Hausaufgaben führen zu Problemen; fehlende Motivation, Schwänzen.

## Lösung
Aus Hausaufgaben werden **Quests**. Lernende erledigen Quests, erhalten **XP** und sammeln **Coins/Belohnungen**.
1. Quests erledigen – Aufgaben finden und erledigen
2. XP erhalten – Fortschritt direkt sehen
3. Belohnungen sammeln – Coins sammeln und Belohnungen kaufen

## Funktionsbereiche (aus Miro / User Story Map)
- **Konto & Profil:** Login via BZZ-Account (umgesetzt als Code an die Schul-Mail, siehe [[006 – Login mit Klassen-E-Mails statt Microsoft]]), Profil anlegen, Profilbild hochladen, Passwort & Autofill
- **Hausaufgaben:** Liste ansehen, nach Fälligkeit sortieren, Details aufklappen, Link zu Moodle, als erledigt markieren, Datei hochladen, Upload-Bestätigung
- **Quests & Belohnungen:** Quests nach Fachgebiet durchsuchen (z. B. Kaggle), annehmen, Ranked-Punkte erhalten, Fortschritt zur nächsten Belohnung, Punktestand prüfen, Belohnung einlösen
- **BZZ-Pass & Rangliste:** XP-Fortschritt, Pass-Stufen, Stufenbelohnung freischalten, Premium-Pass kaufen, Rangliste öffnen, nach Jahrgang/Abteilung filtern, Teilnahme an Rangliste deaktivieren

## Wichtige UX-Erkenntnisse (Usability-Test, 3 BZZ-Schüler)
- Rangliste ist **opt-in** (Einstellungen) – sonst zu viel Konkurrenzdruck.
- Nach Kauf/Abschluss klare Bestätigung zeigen (V1 war unklar).
- Icons immer mit Label; eigene Position in Rangliste fixiert anzeigen.
- Hausaufgaben: wenig Details in der Liste, Rest beim Aufklappen.
- UX-Prinzipien (ISO 9241-110): Sichtbarkeit des Systemstatus, visuelles Feedback, Konsistenz.

## Problem Statement (Miro)
| Nutzende | Probleme | Lösungen | Kennzahlen | Stakeholder | Randbedingungen | Risiken |
|---|---|---|---|---|---|---|
| Lernende, Lehrpersonen | keine Motivation, Schwänzen | Belohnungen, Battlepass | Rangliste, aktive Benutzer | Eltern, Lehrpersonen | keine Ablenkung vom Wesentlichen, nichts Bestehendes manipulieren | Überforderung, Exploits |

**Risiko (Präsentation):** Lehrpersonen stellen Hausaufgaben evtl. nicht auf die Plattform.

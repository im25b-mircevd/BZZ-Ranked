# Design – Figma-Prototyp V2

Quelle: [Figma-Prototyp](https://www.figma.com/proto/CixDiIC6FmDlUR02xCjK1u/BZZ-Ranked?node-id=41-160&page-id=8%3A2&starting-point-node-id=8%3A3) (iPhone 14). Angeschaut am 2026-11-26 im Browser.
Hinweis: Ursprünglich nur visuell angeschaut. **Seit 26.11.2026 hat der Figma-Connector Zugriff** → Farben, Schriften, Abstände und Icons wurden exakt übernommen, siehe [[005 – Design exakt aus Figma übernehmen]] und `src/constants/theme.ts`.

## Stil
- Hell, minimalistisch: hellgrauer Hintergrund, weisse Karten mit feinem Rand und runden Ecken.
- Schwarz als Primärfarbe (Buttons, Level-Diamant), Grün für aktive Toggles, Rot für destruktive Aktionen (Abmelden, Konto löschen).
- Kleine Pill-Badges (z. B. „Bis 17.08“, „+100 XP“, „2450 BZZ-XP“, „1 Neu“).
- Icons immer mit Label (Erkenntnis aus Usability-Test).

## Navigation
Untere Tab-Leiste mit 6 Tabs: **Home · Rangliste · BZZ-Pass · Quests · Shop · Menü**

## Screens
| Screen | Inhalt | Sprint 1? |
|---|---|---|
| **Login** | Microsoft-Stil „Anmelden“, Eingabe nur Benutzername vor `@bzz.ch`, Validierung („Bitte zuerst einen gültigen Benutzernamen eingeben“), dann „Weiter“ | ✅ Registrierung |
| **Ladescreen** | „Willkommen bei BZZ Ranked“, Fünfeck-Logo, Fortschrittsbalken „Profil laden – Deine Quests werden vorbereitet…“ | ✅ |
| **Home** | Avatar + Name, „7 Tage Streak“, Glocke, Level-Balken (LVL 14, 700/1000 XP, LVL 15), Stern in der Mitte, Karten: Hausaufgaben („1 Neu“), Externe Quests, Freunde („3 Freunde online“) | ✅ Level / XP |
| **Quests → Hausaufgaben** | Suche „Quest auswählen…“, Segment Hausaufgaben / Externe Quests, Karten: Fach + Titel + Frist-Badge (z. B. Deutsch – Aufsatz schreiben – Bis 17.08) | ✅ HA-Liste |
| **Hausaufgabe-Detail (Modal)** | Fach, Titel, Frist, Status „Offen“, „+100 XP“, Auftrag, Stichpunkte, Box „Abgabe als PDF“, Button „Datei hochladen“, darunter deaktivierter Button „Zuerst Datei hochladen“ | ✅ Datei hochladen, erledigt markieren |
| **Quests → Externe Quests** | „Thema: Informatik KV“, Karten mit Link (z. B. Java – Auf Kaggle öffnen – +500 XP; Python Listen – +250 XP) | später |
| **Rangliste** | Zurück, Filter-Icon, Suche „Person auswählen…“, Liste: Rang, Avatar, Name, Klasse, XP; eigene Zeile („Du (Emma)“) unten fixiert und hervorgehoben; Hinweis „Erledige Quests, um XP zu sammeln!“ | später |
| **BZZ-Pass** | Level-Balken, „Noch 300 XP bis zum nächsten Level“, Levelpfad mit Diamanten (13 abgeschlossen, 14 „Du bist hier“, 15 nächste Belohnung „Lernstar-Abzeichen“, 16 Profilrahmen, 17 Überraschung), Premium-Karte „Jetzt kaufen – CHF 4.99“ | Level aufsteigen (teilweise) |
| **Shop** | Level + Punkte (350), Belohnungen: Avatar 100, Profilrahmen 200, Jubel-Emote 300, Profil-Hintergrund 500 (gesperrt: „Benötigt 500 Punkte“). „Punkte werden eingelöst. Deine XP bleiben erhalten.“ | später |
| **Menü** | Profilkarte (Name, E-Mail, Klasse), Profil bearbeiten, Einstellungen, Datenschutz, Abmelden; Version „v1.2.0“ | ✅ Profil |
| **Einstellungen** | Benachrichtigungen, Sprache (Deutsch), Dunkelmodus, Ton (Soundeffekte bei Quest-Abschluss) | ✅ Benachrichtigung |
| **Datenschutz** | Profil öffentlich, In der Rangliste mitmachen (opt-in!), Aktivitätsstatus, Daten exportieren, Konto löschen | später |

## Datenmodell-Hinweise aus dem Design
- **Zwei Währungen:** XP (für Level, bleiben erhalten) und **Punkte** (für Shop, werden ausgegeben).
- Level-Schwelle im Beispiel: 1000 XP pro Level.
- Hausaufgabe: Fach, Titel, Auftrag, Stichpunkte, Frist, XP-Belohnung, Status (Offen/Erledigt), Abgabe als PDF.
- Benutzer: Name, E-Mail `@bzz.ch`, Klasse (z. B. W3e), Streak, Level, XP, Punkte, Rangliste-Teilnahme.

## Nicht angeschaut
- Ablauf nach „Datei hochladen“ (Bestätigung, XP-Pop-up) – Prototyp hat im Browser nicht weitergeführt.
- Freunde, Profil bearbeiten, Benachrichtigungs-Glocke, Filter der Rangliste.

# App-Struktur

**Stand:** 09.12.2026 · Siehe auch [[Tech-Stack]], [[Supabase-Einrichtung]], [[Design – Figma-Prototyp]].

## Starten
Im PowerShell-Fenster in **den Projektordner** wechseln (der Ordner, in dem `package.json` liegt – bei jedem woanders, z. B. `cd C:\Users\DEINNAME\Desktop\BZZ-Ranked`):

```powershell
npm install
npx.cmd expo start
```
`npm install` nur einmal nach dem Klonen/Entpacken (lädt die Pakete, `node_modules` ist im ZIP nicht dabei).
QR-Code mit **Expo Go** auf dem Handy scannen. Im Browser: `npx.cmd expo start --web`.

Die **Datenbank (Supabase) muss man nicht starten** – sie läuft in der Cloud. Achtung: Nach 7 Tagen ohne Nutzung pausiert Supabase das Gratis-Projekt → im Dashboard „Restore project“.

**Stolpersteine (getestet am 26.11.2026):**
- PowerShell blockiert `npx` → `npx.cmd` verwenden. In der Eingabeaufforderung (cmd) `cd /d …` und `npx`.
- iPhone: Expo-Konto nötig → `npx.cmd expo login` am Laptop + gleiches Konto in Expo Go.
- Schul-WLAN / ngrok-Tunnel ging nicht → **Hotspot vom Handy**, Laptop damit verbinden, normal `npx.cmd expo start`.
- Für KI-Assistenten steht dasselbe in `AGENTS.md` (wird über `CLAUDE.md` automatisch gelesen).
- Läuft schon ein Expo-Server (z. B. von der KI auf Port 8082), mit **Strg + C** im jeweiligen Fenster beenden oder einen anderen Port nehmen: `npx.cmd expo start --port 8083`.
- Nach neuen Paketen (z. B. `expo-notifications` am 09.12.) einmal `npm install` ausführen.

**Testen als Lehrperson:** Lehrer-Konto in `allowed_emails` mit `role = teacher` (siehe [[Supabase-Einrichtung]]). Beim Login die **ganze E-Mail-Adresse** eintippen.

## Ordner
| Pfad | Inhalt |
|---|---|
| `.env` | Supabase-URL + Publishable Key (öffentlich, darf in die App) |
| `supabase/schema.sql` | Datenbank: Tabellen, Sicherheitsregeln, Server-Funktionen, Startdaten |
| `src/lib/supabase.ts` | Verbindung zu Supabase + deutsche Fehlermeldungen |
| `src/data/app-data.tsx` | Anmeldung + alle Daten aus Supabase (`useAppData()`) |
| `src/data/mock.ts` | nur noch feste Inhalte: Bilder, Fachsymbole, externe Quests, Pass-Texte |
| `src/app/_layout.tsx` | Wurzel-Stack (Schriften laden, Login, Tabs, Pop-up, Unterseiten) |
| `src/app/index.tsx` | angemeldet → Home, sonst → Login |
| `src/app/login.tsx` | Login: Benutzername (oder ganze E-Mail für Lehrpersonen) → Code aus der Mail |
| `src/app/(tabs)/_layout.tsx` | 6 Tabs (nur angemeldet): Home · Rangliste · BZZ-Pass · Quests · Shop · Menü – Lehrpersonen sehen nur Unterricht · Menü |
| `src/app/(tabs)/*.tsx` | die Tab-Screens |
| `src/app/hausaufgabe/[id].tsx` | Hausaufgabe-Pop-up (Upload → Abgeben → XP/Punkte vom Server) |
| `src/app/einstellungen.tsx`, `datenschutz.tsx` | Unterseiten aus dem Menü (Dunkelmodus, Benachrichtigungen, Ranglisten-Teilnahme werden gespeichert) |
| `src/app/lehrer/aufgabe.tsx` | Lehrperson: Hausaufgabe erstellen / bearbeiten ([[007 – Lehrpersonen verwalten Hausaufgaben in der App]]) |
| `src/app/lehrer/[id].tsx` | Lehrperson: wer hat abgegeben, wer nicht, Restzeit; Bearbeiten / Löschen |
| `src/components/teacher-home.tsx` | Startseite „Unterricht“ für Lehrpersonen |
| `src/components/theme.tsx` | Hell-/Dunkelmodus: `useColors()`, `createStyles()` ([[008 – Dunkelmodus mit eigener Farbpalette]]) |
| `src/components/subject-icon.tsx` | Fachsymbol (Figma) oder Buch-Symbol |
| `src/data/school.ts` | Fächer, Informatik-Module, Klassen |
| `src/lib/push.ts` | Push-Nachrichten anmelden/abmelden ([[009 – Push-Nachricht bei neuer Hausaufgabe]]) |
| `src/components/ui.tsx` | Bausteine: Screen, Header, Card, Badge, ListRow, LevelBar, Buttons, Avatar, TextField, Chip, Coin (BZZ-Münze), LoadingState |
| `src/components/tab-bar.tsx` | Tab-Leiste nach Figma |
| `src/components/icon.tsx` | alle Icons aus Figma (`assets/icons/`) |
| `src/constants/theme.ts` | Farben (hell aus Figma + dunkel), Schriften, Abstände |

## Sprint-1-Stellen im Code
| Item | Dev | Datei | Stand |
|---|---|---|---|
| Registrierung | Dev1 | `login.tsx` | ✅ Code per E-Mail, nur Klassenliste |
| Profil erstellen | Dev1 | `(tabs)/menu.tsx` („Profil bearbeiten“) | ⚠️ Profil wird automatisch angelegt; Bearbeiten-Screen fehlt |
| Hausaufgaben-Liste ansehen | Dev2 | `(tabs)/quests.tsx` | ✅ aus Datenbank |
| Aufgabe als erledigt markieren | Dev2 | `hausaufgabe/[id].tsx` | ✅ über Server-Funktion |
| Level aufsteigen | Dev2 | Server-Funktion `award_xp` (über `review_submission` / `review_quest`), `(tabs)/pass.tsx`, `components/level-up.tsx` | ✅ alle 1000 XP, Meldung beim Aufstieg |
| Datei hochladen | Dev3 | `hausaufgabe/[id].tsx`, `src/lib/files.ts` | ✅ echter Upload in Supabase Storage |
| Benachrichtigung vor Abgabefrist | Dev3 | `src/lib/reminders.ts`, `src/lib/push.ts`, `einstellungen.tsx` | ✅ Erinnerung am Vortag (lokal, Handy-Test offen); ⚠️ Push bei **neuer** Hausaufgabe braucht noch EAS-ID + Handy-Test |

Im Code nach `TODO Sprint 1` suchen. Am 09.12.2026 mit echtem Login im Browser getestet (Schüler + Lehrer, hell + dunkel).

## Prüfen
```powershell
npx tsc --noEmit
npx expo lint
```

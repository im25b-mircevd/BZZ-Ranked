# BZZ Ranked – *Lern dich nach oben.*

Handy-App für Lernende am BZZ: Aus Hausaufgaben werden **Quests**. Wer sie erledigt, sammelt **XP** (fürs Level) und **Punkte** (für den Shop) und kann sich freiwillig in der **Rangliste** vergleichen.

Team: Matthieu · David · Telmo – Modul M426 (Klasse IM25b)

## Technik

- **Expo** (React Native) mit **TypeScript**, Navigation mit Expo Router
- Design 1:1 aus dem Figma-Prototyp V2 (Schriften Inter + Nunito, Icons aus Figma)
- Noch **Testdaten** (`src/data/mock.ts`) – Backend (Supabase) folgt

## Loslegen

Voraussetzungen: [Node.js](https://nodejs.org) (LTS) und auf dem Handy die App **Expo Go**.

```bash
git clone https://github.com/im25b-mircevd/BZZ-Ranked.git
cd BZZ-Ranked
npm install
npx expo start
```

Dann den QR-Code mit dem Handy scannen (iPhone: Kamera, Android: Expo Go).

- Handy und Laptop müssen im **selben WLAN** sein. Im Schul-WLAN klappt das oft nicht → **Hotspot vom Handy** nutzen und den Laptop damit verbinden.
- Auf dem **iPhone** verlangt Expo Go ein (kostenloses) Expo-Konto: auf expo.dev registrieren, am Laptop `npx expo login`, in Expo Go mit demselben Konto anmelden.
- Im Browser testen: `npx expo start --web`
- Windows PowerShell blockiert `npx`? → `npx.cmd` statt `npx` verwenden.

## Ordner

| Pfad | Inhalt |
|---|---|
| `src/app/` | Screens (jede Datei = eine Seite), `(tabs)/` = die 6 Tabs |
| `src/components/` | Bausteine (Karten, Buttons, Tab-Leiste, Icons) |
| `src/constants/theme.ts` | Farben, Schriften, Abstände aus Figma |
| `src/data/` | Testdaten und App-Zustand (XP, Punkte) |
| `assets/` | Icons und Bilder aus Figma |
| `vault/` | Obsidian-Vault: Notizen, Entscheidungen, Sprint-Infos |

## Sprint 1

Sprintziel: *„Lernende können sich anmelden und ihre Hausaufgaben eintragen, abgeben und dafür XP sammeln.“*

Die Stellen für die Sprint-1-Aufgaben sind im Code mit `TODO Sprint 1 (Dev1/Dev2/Dev3)` markiert. Details: `vault/Sprint 1.md` und `vault/App-Struktur.md`.

## Prüfen vor dem Commit

```bash
npx tsc --noEmit
npx expo lint
```

# 008 – Dunkelmodus mit eigener Farbpalette
**Datum:** 2026-12-09
**Status:** angenommen

## Kontext
Brian wünscht einen Dunkelmodus. Der Figma-Prototyp V2 hat nur ein helles Design.

## Entscheidung
- Helle Farben bleiben exakt aus Figma (`LightColors` in `src/constants/theme.ts`), die dunklen Farben (`DarkColors`) sind ein **eigener Entwurf**.
- Einstellung: **Wie das Handy** (Standard), **Hell**, **Dunkel** – gespeichert auf dem Gerät. Der Schalter „Dunkelmodus“ in den Einstellungen funktioniert jetzt.
- Technisch: `ThemeProvider`, `useColors()` und `createStyles()` in `src/components/theme.tsx`. Die Figma-Icons werden im Dunkelmodus hell eingefärbt (`tintColor`).

## Folgen
- Neue Screens dürfen Farben nur noch über `useColors()` / `createStyles()` holen.
- Dunkle Palette sollte im Figma nachgezogen und vom Team abgenommen werden.

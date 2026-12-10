# 005 – Design exakt aus Figma übernehmen
**Datum:** 2026-11-26
**Status:** angenommen

## Kontext
Die erste App-Version war nur nach Bildschirmfotos nachgebaut (Standard-Schrift, fremde Icons, geschätzte Farben) und sah anders aus als der Prototyp. Die Definition of Done verlangt: „Das Layout entspricht dem Figma-Prototyp“.

## Entscheidung
- Figma-Datei für das verbundene Konto freigegeben → Design-Daten direkt über den Figma-Connector ausgelesen.
- Farben, Schriftgrössen, Abstände und Radien aus den Figma-Variablen in `src/constants/theme.ts`.
- Schriften wie im Figma: **Inter** (überall) und **Nunito** (Shop-Überschriften) über `@expo-google-fonts`.
- Alle Icons und Bilder als Original-Dateien aus Figma in `assets/icons/` und `assets/images/` (SVG/PNG), angezeigt mit `expo-image`.
- Eigene Tab-Leiste nach Figma-Komponente „BZZ / Navigationselement“ (aktiv: blau #2C4DBE auf #E8EEFF).
- Hausaufgaben-Detail als Pop-up über der Liste (wie im Prototyp), mit den Zuständen Offen → Bereit zur Abgabe → Erledigt.

## Alternativen
- Weiter nach Augenmass nachbauen – ungenau, DoD nicht erfüllbar.
- Icon-Paket (Ionicons) – sieht anders aus als im Prototyp.

## Folgen
- App und Prototyp stimmen in Farben, Schrift, Icons und Layout überein (im Browser bei 390×844 verglichen).
- Neue Figma-Icons müssen heruntergeladen und in `src/components/icon.tsx` eingetragen werden.
- `@expo/vector-icons` wird nicht mehr gebraucht.

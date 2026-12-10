# 002 – Miro-Board per PDF-Export auswerten
**Datum:** 2026-11-26
**Status:** angenommen

## Kontext
Das Miro-Board ist nur mit Login zugänglich. Miro zeichnet Inhalte auf eine Grafikfläche, Text lässt sich im Browser nicht auslesen. Im Board wird ausserdem angezeigt, wer gerade drin ist.

## Entscheidung
Das Board wird als PDF exportiert und in `vault/Anhänge/` abgelegt, dann ausgewertet.

## Alternativen
- Öffentlicher Link – Board ist nicht öffentlich.
- Live im Browser durchzoomen – langsam, kleine Schrift unlesbar, Präsenz im Board sichtbar.
- Export durch Claude – gescheitert, Seitenleiste überdeckt das Export-Menü.

## Folgen
Der Export muss manuell gemacht werden (Board → Export → Save as PDF).

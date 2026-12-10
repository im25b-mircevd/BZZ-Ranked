# 011 – Kaggle-XP berechnet nur der Server
**Datum:** 2026-12-10
**Status:** umgesetzt und getestet (10.12.2026) – Edge Function deployt, Datenbank aktualisiert

## Kontext
Beim Verknüpfen einer Kaggle-Aufgabe schickte die App die XP selbst mit (`add_kaggle_quest` mit `p_xp`, `p_minutes`). Wer die Server-Funktion direkt aufruft, konnte sich so jedes Mal 500 XP geben. Die Lehrperson sieht die Zahl zwar beim Bestätigen, aber der Grundsatz „XP nur vom Server“ (Problem Statement: keine Exploits) war verletzt.

## Entscheidung
- Die Edge Function `estimate-xp` rechnet bei Kaggle-Aufgaben die XP (KI oder einfache Schätzung) und speichert sie mit dem Server-Schlüssel in der neuen Tabelle `kaggle_estimates` (pro Person und Link). Wer aufruft, nimmt sie aus dem Login-Token, nicht aus den gesendeten Daten.
- `kaggle_estimates` ist über die App weder lesbar noch änderbar.
- `add_kaggle_quest(p_url, p_title)` hat keine XP-Parameter mehr und nimmt die XP aus `kaggle_estimates`. Ohne Schätzung → Fehler `ESTIMATE_MISSING`.
- Die alte Version mit XP-Parametern wird beim Ausführen von `schema.sql` gelöscht.
- Hausaufgaben der Lehrpersonen bleiben wie bisher (Lehrpersonen sind vertrauenswürdig, XP 10–500).

## Alternativen
- Lehrperson setzt die XP beim Bestätigen selbst – mehr Arbeit für die Lehrperson, KI-Schätzung wäre nur ein Vorschlag.
- Nur `p_xp` ignorieren und aus `p_minutes` rechnen – `p_minutes` kommt aber auch von der App.
- Datenbank ruft die KI selbst auf – `pg_net` wartet nicht auf die Antwort.

## Folgen
- Einspielen in dieser Reihenfolge: 1. Edge Function neu deployen, 2. `schema.sql` ausführen, 3. neue App-Version verwenden.
- Ältere App-Versionen (altes ZIP) können danach keine Kaggle-Aufgaben mehr verknüpfen.
- Die Kaggle-Schätzung braucht jetzt den Server: Ist die Edge Function nicht erreichbar, kann man nicht verknüpfen (Meldung „Die XP konnten nicht berechnet werden“).

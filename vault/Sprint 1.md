# Sprint 1
**Datum Planning:** 25.11.2026 · **Teilnehmende:** PO, Scrum Master, Entwicklungsteam
**Quelle:** `Anhänge/Projekt BZZ Ranked Sprint Sprint 1.txt`

## Sprintziel
> „Lernende können sich anmelden und ihre Hausaufgaben eintragen, abgeben und dafür XP sammeln.“

## Backlog Items
| Item | Prio | Grösse | Verantwortlich | Stand (10.12.2026) |
|---|---|---|---|---|
| Registrierung | 5 | L | Dev1 | ✅ gebaut: Code per E-Mail, nur Klassenliste – noch nicht mit echtem Login getestet |
| Hausaufgaben-Liste ansehen | 5 | S | Dev2 | ✅ gebaut (aus Datenbank) |
| Datei hochladen | 5 | M | Dev3 | ✅ gebaut (Supabase Storage, im Browser getestet) |
| Profil erstellen | 3 | S | Dev1 | ⚠️ Profil wird beim ersten Login automatisch angelegt; „Profil bearbeiten“ fehlt |
| Aufgabe als erledigt markieren | 3 | S | Dev2 | ✅ gebaut (Server vergibt +100 XP, +25 Punkte) |
| Benachrichtigung vor Abgabefrist | 3 | M | Dev3 | ✅ gebaut (Erinnerung am Vortag, lokal) – Handy-Test offen |
| Level aufsteigen | 2 | L | Dev2 | ✅ gebaut (alle 1000 XP) |

Details: [[App-Struktur]]. Nach Definition of Done ist **noch keine Story „Done“** (zweite Person testen, PO-Abnahme fehlen).

## Risiken & offene Punkte
- Registrierung und Level aufsteigen sind beide L → früh melden, falls es klemmt.
- ~~BZZ-Login: echte Anbindung oder Testdaten? → PO~~ → Schule sagt nein, Lösung: Klassen-E-Mails ([[006 – Login mit Klassen-E-Mails statt Microsoft]])
- Level aufsteigen braucht XP → „Aufgabe als erledigt markieren“ zuerst.

## Definition of Done
Eine User Story ist Done, wenn:
- [ ] alle Akzeptanzkriterien erfüllt sind
- [ ] die Funktion von einer zweiten Person getestet wurde
- [ ] das Layout dem Figma-Prototyp entspricht
- [ ] der Code kommentiert ist
- [ ] keine bekannten Fehler offen sind
- [ ] der Product Owner die Story abgenommen hat

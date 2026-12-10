# 010 – KI-Schätzung mit Gemini Gratis-Tarif
**Datum:** 2026-12-10
**Status:** angenommen (Entscheid Brian) – Team/PO informieren

## Kontext
Trello-Karte „KI berechnet XP“: Eine KI soll den Aufwand einer Aufgabe schätzen. Die Edge Function `estimate-xp` war zuerst mit Claude (Anthropic) gebaut – das kostet pro Schätzung (ca. 1 Rappen) und die Kosten gingen auf das Konto von Brian.

## Entscheidung
- **Gemini (Google) im Gratis-Tarif**, Modell `gemini-3.5-flash-lite` (änderbar mit dem Secret `GEMINI_MODEL`).
- Schlüssel erstellt Brian selbst in Google AI Studio und trägt ihn in Supabase → Edge Functions → Secrets als `GEMINI_API_KEY` ein. Er liegt nur auf dem Server, nie in der App, nie im Git/ZIP.
- Claude bleibt im Code als Alternative (Secret `ANTHROPIC_API_KEY`), ist aber nicht aktiv.
- Ohne Schlüssel oder bei Fehler: einfache Schätzung nach Textlänge, in der App als „KI nicht erreichbar“ markiert.

## Alternativen (geprüft am 09./10.12.2026)
| Variante | Kosten | Hinweis |
|---|---|---|
| Gemini gratis | 0 | gewählt – siehe Risiken |
| Gemini bezahlt | mind. 5 $ aufladen, dann sehr billig | Daten nicht im Training, für Schweiz erlaubt |
| Claude | ca. 1 Rappen/Schätzung | schon eingebaut |
| DeepSeek | Guthaben, extrem billig | Daten werden in China gespeichert |
| Ohne KI | 0 | Regel-Schätzung |

## Risiken / bewusst in Kauf genommen
- Googles Bedingungen: Für Apps, die Nutzer in der **Schweiz/EU/UK** verwenden, ist eigentlich nur der bezahlte Tarif vorgesehen. Google könnte den Schlüssel sperren → App fällt automatisch auf die einfache Schätzung zurück.
- Mindestalter 18 – laut Brian sind alle Nutzer über 18 (Achtung: Persona Emma ist 17).
- Im Gratis-Tarif nutzt Google die Eingaben zum Verbessern seiner Produkte, Menschen können sie lesen. Die Funktion schickt nur Fach, Titel, Auftrag, Hinweise – **keine Namen/E-Mails**. Lehrpersonen sollen keine persönlichen Angaben in Aufgaben schreiben.
- Tageslimits des Gratis-Tarifs (für eine Klasse ausreichend).

## Folgen
- Kosten: 0.
- Bei Wechsel auf bezahlt: nur Abrechnung in AI Studio aktivieren, Code bleibt gleich.

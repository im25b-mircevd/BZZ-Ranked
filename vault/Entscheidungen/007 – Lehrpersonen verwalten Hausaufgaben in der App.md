# 007 – Lehrpersonen verwalten Hausaufgaben in der App
**Datum:** 2026-12-09
**Status:** angenommen (Wunsch von Brian)

## Kontext
Bisher wurden Hausaufgaben nur im Supabase-Dashboard eingetragen. Lehrpersonen sollen sie selbst in der App posten, ändern und die Abgaben verfolgen können.

## Entscheidung
- **Rolle** `teacher` in `allowed_emails` / `profiles` (Standard `student`). Lehrpersonen dürfen auch eine Nicht-BZZ-Adresse haben → Login nimmt eine ganze E-Mail-Adresse an (mit „@“).
- Erste Lehrperson: **Safael Nestler** (Adresse nur in Supabase, nicht im Git).
- **Hausaufgabe erstellen:** Fach → bei **Informatik** zusätzlich Modul → Name, Beschreibung, Hinweise, **Frist mit Uhrzeit** (`due_at`), **Klassen** (IM25b, IM25a, IM26a, IM24b, IM24a). Ändern und Löschen auch nach dem Posten.
- **Fächer** aus der Kursliste IM25b, nur der Name vor dem Komma; **IDAF-Kurse und Französisch/Delf weggelassen**. Informatik-Module: M114, M117, M162, M164, M165, M231, M293, M319, M322, M426, M431 (nur IMS-Klassen). Liste in `src/data/school.ts`.
- **Abgabe-Übersicht:** pro Aufgabe „abgegeben / betroffen“, Liste „noch offen“ / „abgegeben“ mit Zeitpunkt, Restzeit. Grundlage ist die Klassenliste, damit auch Personen ohne Login als „offen“ erscheinen.
- Schüler/innen sehen nur Aufgaben **ihrer Klasse**; Lehrpersonen erscheinen nicht in der Rangliste.
- Lehrpersonen sehen in der App nur die Tabs **Unterricht** und **Menü**.

## Alternativen
- Weiter im Dashboard pflegen – für Lehrpersonen zu umständlich.
- Eigene Lehrer-App – unnötig, gleiche Codebasis reicht.

## Folgen
- Neue Screens (eigener Entwurf, nicht im Figma): `src/components/teacher-home.tsx`, `src/app/lehrer/aufgabe.tsx`, `src/app/lehrer/[id].tsx` → im Figma nachziehen (Definition of Done).
- Sicherheit über RLS + Server-Funktionen `get_teacher_overview`, `get_homework_status` (nur Lehrpersonen). XP/Punkte einer Aufgabe kann die Lehrperson nicht ändern (Standard 100 XP / 25 Punkte).

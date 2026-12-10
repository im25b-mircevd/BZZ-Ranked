# Supabase-Einrichtung

Projekt: `https://hprcjfrptslvzxdennrd.supabase.co` (Werte für die App stehen in `.env`).
Siehe [[006 – Login mit Klassen-E-Mails statt Microsoft]] und [[Tech-Stack]].

## Einmalig im Supabase-Dashboard

### 1. Tabellen anlegen
1. Supabase → Projekt öffnen → links **SQL Editor** → **New query**.
2. Den ganzen Inhalt von `supabase/schema.sql` hineinkopieren → **Run**.
3. Erwartet: „Success. No rows returned“.

Das legt an: `allowed_emails`, `profiles`, `homework` (mit 2 Beispiel-Hausaufgaben), `submissions`, `shop_items` (4 Belohnungen), `purchases` + Sicherheitsregeln + Server-Funktionen für XP/Punkte.

> **Stand 03.12.2026:** Schema ist eingespielt (inkl. Leserechte für angemeldete Personen – neue Supabase-Projekte vergeben die nicht mehr automatisch). Geprüft: angemeldete Personen dürfen `profiles`, `homework`, `submissions`, `shop_items`, `purchases` lesen; `allowed_emails` ist gesperrt; ohne Login ist alles gesperrt.

### 2. E-Mail-Vorlage auf Code umstellen ✅ (03.12.2026 erledigt)
Standardmässig schickt Supabase einen **Link**, die App braucht aber einen **Code**.
**Wichtig:** Supabase erlaubt das Ändern der Vorlage nur mit **eigenem Mail-Dienst (SMTP)** – also zuerst Schritt 4 erledigen.
Erledigt für **„Magic link or OTP“** und **„Confirm sign up“** (Betreff: `Dein BZZ-Ranked-Code: {{ .Token }}`).
1. **Authentication** → **Emails** → Vorlage **Magic link or OTP**.
2. Betreff z. B.: `Dein BZZ-Ranked-Code`
3. Inhalt ersetzen durch:
   ```html
   <h2>Dein Code für BZZ Ranked</h2>
   <p>Gib diesen Code in der App ein:</p>
   <p style="font-size:28px;font-weight:bold;letter-spacing:4px">{{ .Token }}</p>
   <p>Der Code ist 1 Stunde gültig. Falls du das nicht warst, ignoriere diese Mail.</p>
   ```
4. Speichern.

### 3. Klassenliste hochladen ✅ (03.12.2026: 16 Personen der IM25b eingetragen)
`allowed_emails` hat zusätzlich `first_name` und `last_name`, weil BZZ-Adressen „Nachname + Initiale“ sind (z. B. `caib@bzz.ch`). Beim ersten Login werden die Namen ins Profil übernommen.
Neue Personen: im Table Editor eine Zeile hinzufügen (E-Mail kleingeschrieben, Klasse, Vor- und Nachname).

Ursprüngliche Anleitung (CSV-Import):
1. Auf dem eigenen Laptop eine Datei `klasse.csv` erstellen (**nicht** im Projektordner speichern!):
   ```csv
   email,class_name
   vorname.nachname@bzz.ch,IM25b
   ```
   Eine Zeile pro Person, alles **kleingeschrieben**.
2. Supabase → **Table Editor** → Tabelle `allowed_emails` → **Insert** → **Import data from CSV** → Datei wählen → Import.
3. Die Datei danach löschen oder sicher aufbewahren – nicht ins Repo, nicht ins ZIP.

### 4. Eigener Mail-Versand (Brevo) ✅ (03.12.2026 erledigt)
- Brevo-Konto, Absender „BZZ Ranked <caib@bzz.ch>“ (verifiziert), SMTP-Schlüssel „supabase-bzz.ranked“ (läuft ab: 03.12.2027 → dann neuen erstellen und in Supabase ersetzen).
- Supabase → Authentication → Emails → **SMTP Settings**: Host `smtp-relay.brevo.com`, Port `587`, Benutzer = Brevo-Login, Passwort = SMTP-Schlüssel.
- Limits: Supabase 30 Mails/Stunde (anpassbar unter **Rate Limits**), Brevo gratis 300/Tag.
- Mails können im **Spam** landen (DMARC von bzz.ch ist `p=none`).

### 5. Update 09.12.2026: Lehrpersonen, Klassen, Push ✅
- `supabase/schema.sql` erneut ausgeführt (die Datei kann jederzeit wieder laufen, Daten bleiben). Neu: Rolle `teacher`, Hausaufgaben mit Modul, Frist mit Uhrzeit (`due_at`) und Klassen (`class_names`), Lehrer-Rechte, Funktionen `get_teacher_overview` / `get_homework_status`, Tabelle `push_tokens`, Erweiterung `pg_net` + Push-Trigger. Siehe [[007 – Lehrpersonen verwalten Hausaufgaben in der App]], [[009 – Push-Nachricht bei neuer Hausaufgabe]].
- Lehrperson Safael Nestler in `allowed_emails` eingetragen (`role = teacher`, `class_name` leer).
- Getestet per SQL (zurückgerollt): Lehrperson erstellt/ändert Aufgabe ✅, Übersicht zählt Abgaben ✅, Schüler/in sieht nur Aufgaben der eigenen Klasse ✅.
- **Neue Lehrperson freischalten:** Table Editor → `allowed_emails` → Insert row: E-Mail (klein), `role` = `teacher`, `class_name` leer, Vor- und Nachname.

## Testen (Login mit Code)
Auf der Liste steht zum Testen: `caib@bzz.ch` (eingetragen am 03.12.2026).
1. App starten (`npx.cmd expo start`), Benutzername eingeben → **Weiter**.
2. Code aus der Schul-Mail (evtl. Spam-Ordner) eingeben → **Anmelden**.
3. Erwartet: Home mit Level 1, 0 XP. Hausaufgabe abgeben → +100 XP, +25 Punkte. App neu starten → Werte bleiben.
4. Adresse, die **nicht** in der Liste ist → „Diese E-Mail ist nicht für BZZ Ranked freigeschaltet.“ ✅ (am 03.12. getestet)

> Noch offen: **Site URL** unter Authentication → URL Configuration auf die Web-Adresse der App setzen, sobald es eine gibt (z. B. Vercel).

## Was wo gespeichert ist
| Tabelle | Inhalt | Wer darf lesen |
|---|---|---|
| `allowed_emails` | Klassenliste | niemand über die App (nur Dashboard) |
| `profiles` | Name, Klasse, Level, XP, Punkte | nur die Person selbst |
| `homework` | Hausaufgaben | Schüler/innen: nur ihre Klasse · Lehrpersonen: alle (dürfen auch schreiben) |
| `push_tokens` | Push-Token pro Handy | niemand direkt (nur über Funktionen) |
| `submissions` | Abgaben | nur die Person selbst |
| `shop_items` / `purchases` | Shop / Käufe | alle / nur die Person selbst |
| Rangliste | Funktion `get_leaderboard` | nur Vorname, Klasse, XP – und nur wer „In der Rangliste mitmachen“ an hat |

XP und Punkte gibt es nur auf dem Server, wenn eine Lehrperson bestätigt (`review_submission` / `review_quest` → interne Funktion `award_xp`). Ausgegeben werden Punkte über `buy_reward`. Die App kann XP und Punkte nicht direkt setzen. Kaggle-XP berechnet die Edge Function `estimate-xp` und speichert sie in `kaggle_estimates` ([[011 – Kaggle-XP berechnet nur der Server]]).

### Update 10.12.2026 (abends): Kaggle-XP nur vom Server ✅ (eingespielt und getestet)
So wurde es gemacht (für ein neues Supabase-Projekt genauso):
1. Supabase → **Edge Functions** → `estimate-xp` → Code durch den Inhalt von `supabase/functions/estimate-xp/index.ts` ersetzen → **Deploy**.
2. Danach `supabase/schema.sql` im **SQL Editor** erneut ausführen (neue Tabelle `kaggle_estimates`, neue `add_kaggle_quest` ohne XP-Parameter).
3. Erst dann funktioniert „Kaggle verknüpfen“ in der neuen App-Version. Ältere App-Versionen (altes ZIP) können danach keine Kaggle-Aufgaben mehr verknüpfen.

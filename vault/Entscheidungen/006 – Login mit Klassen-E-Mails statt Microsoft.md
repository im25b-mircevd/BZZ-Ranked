# 006 – Login mit Klassen-E-Mails statt Microsoft
**Datum:** 2026-12-03
**Status:** angenommen (Vorschlag der Lehrerin)

## Kontext
Ein echter Microsoft-/BZZ-Login braucht eine App-Registrierung bzw. Freigabe durch die BZZ-Informatik. Die Schule hat **abgelehnt**. Die Lehrerin schlägt vor, stattdessen die E-Mail-Adressen der Klasse zu verwenden.

## Entscheidung (geplant)
- Login über **Supabase Auth** mit der `@bzz.ch`-Adresse.
- Nur Adressen aus einer **Erlaubt-Liste** (Klasse IM25b) dürfen sich anmelden; alle anderen werden abgelehnt.
- Variante offen (mit Team/PO klären):
  - **Code per E-Mail** (kein Passwort, passt zum bestehenden Login-Screen „nur Teil vor @bzz.ch“), oder
  - **E-Mail + Passwort**, das jede Person beim ersten Login selbst festlegt.

## Umsetzung (03.12.2026)
- **Jetzt: E-Mail + Passwort.** Beim ersten Mal „Konto erstellen“ → Bestätigungs-Mail mit Link (Supabase-Standardmail) → danach mit Passwort anmelden.
- Grund: Ohne eigenen Mail-Dienst (SMTP) lässt Supabase die Mail-Vorlage nicht ändern und verschickt nur einen Link, keinen Code. Ausserdem nur sehr wenige Mails pro Stunde.
- **Später: Code per E-Mail**, sobald ein eigener Mail-Dienst (z. B. Resend/Brevo) eingerichtet ist – nötig, wenn sich die ganze Klasse registrieren soll.
- Getestet: Adresse nicht auf der Liste → „Diese E-Mail ist nicht für BZZ Ranked freigeschaltet.“ (es wird kein Konto angelegt, keine Mail verschickt).

## Update 03.12.2026 (später am Tag): Code per E-Mail aktiv
- Eigener Mail-Versand über **Brevo** eingerichtet (Absender „BZZ Ranked <caib@bzz.ch>“, SMTP `smtp-relay.brevo.com:587`). Brevo wurde gewählt, weil es **ohne eigene Domain** an beliebige Adressen senden darf (Resend nicht).
- Mail-Vorlagen „Magic link or OTP“ und „Confirm sign up“ verschicken jetzt einen **Code** (`{{ .Token }}`).
- App-Login wieder auf **Code per E-Mail** umgestellt (kein Passwort).
- Limit: 30 Mails pro Stunde (Supabase, anpassbar unter Authentication → Rate Limits), Brevo gratis 300 pro Tag.
- DMARC von bzz.ch ist `p=none` → Mails werden nicht blockiert, können aber im Spam landen.

## Alternativen
- Echter Microsoft-Login – von der Schule abgelehnt.
- Nur Testdaten ohne Login – erfüllt Sprint-Item „Registrierung“ nicht.

## Folgen / Datenschutz
- Die E-Mail-Liste der Klasse ist **persönliche Daten**: nur in Supabase speichern, **nicht ins GitHub-Repo und nicht ins ZIP**.
- Supabase verschickt mit dem eingebauten Mail-Dienst nur sehr wenige E-Mails pro Stunde → für eine ganze Klasse evtl. eigenen Mail-Versand (SMTP) einrichten oder Passwort-Variante wählen.
- Login-Screen kann optisch bleiben; Microsoft-Logo und -Farben sollten aber ersetzt werden, damit es nicht wie ein echter Microsoft-Login aussieht.

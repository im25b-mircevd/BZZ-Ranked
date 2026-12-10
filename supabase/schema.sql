-- =====================================================================
-- BZZ Ranked – Datenbank-Schema für Supabase
-- Im Supabase-Dashboard ausführen: SQL Editor → New query →
-- diesen ganzen Inhalt einfügen → "Run".
-- Die Datei kann jederzeit erneut ausgeführt werden (bringt eine bestehende
-- Datenbank auf den neuen Stand, ohne Daten zu löschen).
--
-- Sicherheit:
--  * Alle Tabellen haben Row Level Security (RLS): jede Person sieht nur, was sie sehen darf.
--  * XP und Punkte kann die App NICHT direkt ändern – nur über die Funktionen
--    submit_homework() und buy_reward(), die auf dem Server rechnen (Schutz vor Schummeln).
--  * Registrieren können sich nur E-Mails aus der Tabelle allowed_emails (Klassenliste).
--    Die Liste ist über die App nicht lesbar.
--  * Lehrpersonen (role = 'teacher' in allowed_emails) dürfen Hausaufgaben erstellen,
--    ändern und löschen und sehen, wer abgegeben hat.
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1. Erlaubte E-Mails (Klassenliste) – Daten per "Import data from CSV" einfügen
-- ---------------------------------------------------------------------
create table if not exists public.allowed_emails (
  email      text primary key check (email = lower(email)),
  class_name text not null default 'IM25b',
  created_at timestamptz not null default now()
);
-- BZZ-Adressen sind "nachname + Initiale" (z. B. caib@bzz.ch) → Namen aus der Klassenliste übernehmen
alter table public.allowed_emails add column if not exists first_name text;
alter table public.allowed_emails add column if not exists last_name text;
-- Rolle: 'student' (Schüler/in) oder 'teacher' (Lehrperson). Bei Lehrpersonen class_name leer lassen ('').
alter table public.allowed_emails add column if not exists role text not null default 'student';
alter table public.allowed_emails drop constraint if exists allowed_emails_role_check;
alter table public.allowed_emails add constraint allowed_emails_role_check check (role in ('student', 'teacher'));
alter table public.allowed_emails enable row level security;
-- Keine Policies: über die App weder lesbar noch änderbar (nur im Dashboard).

-- ---------------------------------------------------------------------
-- 2. Profile (eines pro angemeldeter Person, wird automatisch angelegt)
-- ---------------------------------------------------------------------
create table if not exists public.profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  email       text not null unique,
  first_name  text not null default '',
  last_name   text not null default '',
  class_name  text not null default '',
  level       int  not null default 1,
  level_xp    int  not null default 0,  -- XP im aktuellen Level (0–999)
  total_xp    int  not null default 0,  -- alle XP, für die Rangliste
  points      int  not null default 0,  -- Shop-Punkte (BZZ-Münzen)
  streak_days int  not null default 0,
  in_ranking  boolean not null default true,
  created_at  timestamptz not null default now()
);
alter table public.profiles add column if not exists role text not null default 'student';
alter table public.profiles drop constraint if exists profiles_role_check;
alter table public.profiles add constraint profiles_role_check check (role in ('student', 'teacher'));
alter table public.profiles enable row level security;

drop policy if exists "Eigenes Profil lesen" on public.profiles;
create policy "Eigenes Profil lesen" on public.profiles
  for select to authenticated using (id = (select auth.uid()));

drop policy if exists "Eigenes Profil ändern" on public.profiles;
create policy "Eigenes Profil ändern" on public.profiles
  for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));

-- Nur Name und Ranglisten-Teilnahme dürfen direkt geändert werden – XP/Punkte/Rolle nicht.
-- Wurde das Profil beim ersten Start ausgefüllt? (Trello Done: "Profil erstellen")
alter table public.profiles add column if not exists profile_completed boolean not null default false;

revoke insert, update, delete on public.profiles from anon, authenticated;
grant update (first_name, last_name, in_ranking, profile_completed) on public.profiles to authenticated;

-- Hilfsfunktionen für die Sicherheitsregeln (lesen nur das eigene Profil)
create or replace function public.is_teacher()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'teacher');
$$;

create or replace function public.my_class()
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select class_name from public.profiles where id = auth.uid();
$$;

-- Beim ersten Login: prüfen, ob die E-Mail erlaubt ist, und Profil anlegen.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_class text;
  v_first text;
  v_last  text;
  v_role  text;
  v_local text;
begin
  select class_name, first_name, last_name, role into v_class, v_first, v_last, v_role
  from public.allowed_emails where email = lower(new.email);
  if not found then
    raise exception 'EMAIL_NOT_ALLOWED';
  end if;

  -- Namen aus der Klassenliste; falls leer, aus der Adresse raten ("emma.fischer" → Emma / Fischer)
  v_local := split_part(lower(new.email), '@', 1);
  insert into public.profiles (id, email, first_name, last_name, class_name, role)
  values (
    new.id,
    lower(new.email),
    coalesce(nullif(v_first, ''), initcap(split_part(v_local, '.', 1))),
    coalesce(nullif(v_last, ''), initcap(split_part(v_local, '.', 2))),
    coalesce(v_class, ''),
    v_role
  );
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------
-- 3. Hausaufgaben (von Lehrpersonen in der App erstellt und bearbeitet)
-- ---------------------------------------------------------------------
create table if not exists public.homework (
  id          text primary key default gen_random_uuid()::text,
  subject     text not null,
  module      text,                         -- nur bei Informatik, z. B. 'M426'
  title       text not null,
  due_date    date,                         -- alt (nur noch für ältere Zeilen) – neu: due_at
  due_at      timestamptz not null,         -- Abgabefrist mit Uhrzeit
  xp          int  not null default 100,
  points      int  not null default 25,
  task        text not null,
  bullets     text[] not null default '{}',
  class_name  text,                         -- alt – neu: class_names
  class_names text[] not null default '{}', -- betroffene Klassen, z. B. {IM25b,IM25a}
  created_by  uuid default auth.uid() references public.profiles (id) on delete set null,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- Bestehende Datenbank auf den neuen Stand bringen
alter table public.homework alter column id set default gen_random_uuid()::text;
alter table public.homework add column if not exists module text;
alter table public.homework add column if not exists due_at timestamptz;
alter table public.homework add column if not exists class_names text[] not null default '{}';
alter table public.homework add column if not exists created_by uuid default auth.uid() references public.profiles (id) on delete set null;
alter table public.homework add column if not exists updated_at timestamptz not null default now();
update public.homework set class_names = array[class_name] where cardinality(class_names) = 0 and class_name is not null;
update public.homework set due_at = (due_date + time '23:59') at time zone 'Europe/Zurich' where due_at is null and due_date is not null;
alter table public.homework alter column due_date drop not null;
alter table public.homework alter column class_name drop not null;
alter table public.homework alter column class_name drop default;
alter table public.homework alter column due_at set not null;
-- Sprint 2: Anhang (Storage) und KI-Schätzung der XP
alter table public.homework add column if not exists attachment_path text;
alter table public.homework add column if not exists attachment_name text;
alter table public.homework add column if not exists xp_minutes int;
alter table public.homework add column if not exists xp_reason text;
alter table public.homework drop constraint if exists homework_xp_check;
alter table public.homework add constraint homework_xp_check check (xp between 10 and 500);

alter table public.homework drop constraint if exists homework_classes_check;
alter table public.homework add constraint homework_classes_check
  check (cardinality(class_names) > 0 and class_names <@ array['IM24a', 'IM24b', 'IM25a', 'IM25b', 'IM26a']);
alter table public.homework drop constraint if exists homework_text_check;
alter table public.homework add constraint homework_text_check
  check (length(trim(title)) > 0 and length(trim(subject)) > 0 and length(trim(task)) > 0);

alter table public.homework enable row level security;

-- Schüler/innen sehen nur Aufgaben ihrer Klasse, Lehrpersonen alle.
drop policy if exists "Hausaufgaben lesen" on public.homework;
create policy "Hausaufgaben lesen" on public.homework
  for select to authenticated
  using ((select public.is_teacher()) or (select public.my_class()) = any (class_names));

-- Nur Lehrpersonen dürfen Aufgaben erstellen, ändern und löschen.
drop policy if exists "Lehrpersonen erstellen Hausaufgaben" on public.homework;
create policy "Lehrpersonen erstellen Hausaufgaben" on public.homework
  for insert to authenticated
  with check ((select public.is_teacher()) and created_by = (select auth.uid()));

drop policy if exists "Lehrpersonen ändern Hausaufgaben" on public.homework;
create policy "Lehrpersonen ändern Hausaufgaben" on public.homework
  for update to authenticated
  using ((select public.is_teacher())) with check ((select public.is_teacher()));

drop policy if exists "Lehrpersonen löschen Hausaufgaben" on public.homework;
create policy "Lehrpersonen löschen Hausaufgaben" on public.homework
  for delete to authenticated using ((select public.is_teacher()));

-- Nur diese Felder darf die App schreiben – XP, Punkte und Ersteller bleiben fest.
revoke insert, update, delete on public.homework from anon, authenticated;
grant insert (subject, module, title, task, bullets, due_at, class_names, xp, xp_minutes, xp_reason, attachment_path, attachment_name) on public.homework to authenticated;
grant update (subject, module, title, task, bullets, due_at, class_names, xp, xp_minutes, xp_reason, attachment_path, attachment_name) on public.homework to authenticated;
grant delete on public.homework to authenticated;

-- "Zuletzt geändert" automatisch setzen
create or replace function public.touch_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

-- Punkte für den Shop folgen aus den XP (ein Viertel, mindestens 5)
create or replace function public.homework_points()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.points := greatest(5, round(new.xp / 4.0)::int);
  return new;
end;
$$;

drop trigger if exists homework_points on public.homework;
create trigger homework_points
  before insert or update of xp on public.homework
  for each row execute function public.homework_points();

drop trigger if exists homework_touch on public.homework;
create trigger homework_touch
  before update on public.homework
  for each row execute function public.touch_updated_at();

-- ---------------------------------------------------------------------
-- 4. Abgaben
-- ---------------------------------------------------------------------
create table if not exists public.submissions (
  user_id      uuid not null references public.profiles (id) on delete cascade,
  homework_id  text not null references public.homework (id) on delete cascade,
  file_name    text not null,
  submitted_at timestamptz not null default now(),
  primary key (user_id, homework_id)
);
-- Sprint 2: Status (eingereicht → bestätigt/abgelehnt), Datei im Storage, Rückmeldung der Lehrperson.
-- Bestehende Abgaben haben ihre XP schon bekommen → 'approved'; neue starten als 'pending'.
alter table public.submissions add column if not exists status text not null default 'approved';
alter table public.submissions alter column status set default 'pending';
alter table public.submissions drop constraint if exists submissions_status_check;
alter table public.submissions add constraint submissions_status_check check (status in ('pending', 'approved', 'rejected'));
alter table public.submissions add column if not exists file_path text;
alter table public.submissions add column if not exists reviewed_at timestamptz;
alter table public.submissions add column if not exists review_note text;
alter table public.submissions add column if not exists xp_awarded int;
alter table public.submissions enable row level security;

drop policy if exists "Eigene Abgaben lesen" on public.submissions;
create policy "Eigene Abgaben lesen" on public.submissions
  for select to authenticated using (user_id = (select auth.uid()));

revoke insert, update, delete on public.submissions from anon, authenticated;

-- ---------------------------------------------------------------------
-- 5. Shop: Belohnungen und Käufe
-- ---------------------------------------------------------------------
create table if not exists public.shop_items (
  id    text primary key,
  name  text not null,
  price int  not null check (price > 0),
  sort  int  not null default 0
);
alter table public.shop_items enable row level security;

drop policy if exists "Shop lesen" on public.shop_items;
create policy "Shop lesen" on public.shop_items
  for select to authenticated using (true);

create table if not exists public.purchases (
  user_id    uuid not null references public.profiles (id) on delete cascade,
  item_id    text not null references public.shop_items (id) on delete cascade,
  price      int  not null,
  created_at timestamptz not null default now(),
  primary key (user_id, item_id)
);
alter table public.purchases enable row level security;

drop policy if exists "Eigene Käufe lesen" on public.purchases;
create policy "Eigene Käufe lesen" on public.purchases
  for select to authenticated using (user_id = (select auth.uid()));

revoke insert, update, delete on public.purchases from anon, authenticated;

-- ---------------------------------------------------------------------
-- 6. Server-Funktionen (die einzigen Wege, XP und Punkte zu ändern)
-- ---------------------------------------------------------------------

-- Interne Hilfsfunktion: XP und Punkte gutschreiben (Level-Aufstieg alle 1000 XP).
-- Wird nur von review_submission / review_quest aufgerufen, nie direkt von der App.
create or replace function public.award_xp(p_user uuid, p_xp int, p_points int)
returns json
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_level int;
  v_xp    int;
  v_up    boolean := false;
begin
  select level, level_xp + p_xp into v_level, v_xp
  from public.profiles where id = p_user for update;

  while v_xp >= 1000 loop
    v_xp := v_xp - 1000;
    v_level := v_level + 1;
    v_up := true;
  end loop;

  update public.profiles
  set level = v_level,
      level_xp = v_xp,
      total_xp = total_xp + p_xp,
      points = points + p_points
  where id = p_user;

  return json_build_object('xp', p_xp, 'points', p_points, 'level_up', v_up, 'level', v_level);
end;
$$;

-- Hausaufgabe abgeben (Trello: "Lehrperson bestätigt Erledigung"):
-- Die Abgabe ist zuerst "pending" (eingereicht). XP gibt es erst, wenn die Lehrperson bestätigt.
-- Eine abgelehnte Abgabe kann neu eingereicht werden.
drop function if exists public.submit_homework(text, text);
create or replace function public.submit_homework(p_homework_id text, p_file_name text, p_file_path text default null)
returns json
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid    uuid := auth.uid();
  v_hw     public.homework%rowtype;
  v_status text;
begin
  if v_uid is null then
    raise exception 'NOT_LOGGED_IN';
  end if;
  if coalesce(trim(p_file_name), '') = '' then
    raise exception 'FILE_REQUIRED';
  end if;
  if p_file_path is not null and p_file_path not like 'abgaben/' || v_uid::text || '/%' then
    raise exception 'INVALID_FILE';
  end if;

  -- Nur Aufgaben der eigenen Klasse (Lehrpersonen haben keine Klasse → können nicht abgeben)
  select * into v_hw from public.homework where id = p_homework_id;
  if not found or not (coalesce(public.my_class(), '') = any (v_hw.class_names)) then
    raise exception 'HOMEWORK_NOT_FOUND';
  end if;

  select status into v_status from public.submissions where user_id = v_uid and homework_id = p_homework_id;
  if v_status in ('pending', 'approved') then
    raise exception 'ALREADY_SUBMITTED';
  elsif v_status = 'rejected' then
    update public.submissions
    set status = 'pending', file_name = p_file_name, file_path = p_file_path, submitted_at = now(),
        reviewed_at = null, review_note = null
    where user_id = v_uid and homework_id = p_homework_id;
  else
    insert into public.submissions (user_id, homework_id, file_name, file_path, status)
    values (v_uid, p_homework_id, p_file_name, p_file_path, 'pending');
  end if;

  return json_build_object('status', 'pending', 'xp', v_hw.xp, 'points', v_hw.points);
end;
$$;

-- Abgabe zurückziehen (Trello Done: "Ich kann das Abhaken rückgängig machen") – nur solange sie noch nicht bestätigt ist.
create or replace function public.unsubmit_homework(p_homework_id text)
returns json
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_path text;
begin
  delete from public.submissions
  where user_id = auth.uid() and homework_id = p_homework_id and status in ('pending', 'rejected')
  returning file_path into v_path;
  if not found then
    raise exception 'NOT_PENDING';
  end if;
  return json_build_object('file_path', v_path);
end;
$$;

-- Lehrperson bestätigt oder lehnt eine Abgabe ab. Bei Bestätigung gibt es XP und Punkte.
create or replace function public.review_submission(p_user_id uuid, p_homework_id text, p_approve boolean, p_note text default null)
returns json
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_hw public.homework%rowtype;
begin
  if not public.is_teacher() then
    raise exception 'NOT_TEACHER';
  end if;
  select * into v_hw from public.homework where id = p_homework_id;
  if not exists (select 1 from public.submissions where user_id = p_user_id and homework_id = p_homework_id and status = 'pending') then
    raise exception 'NOT_PENDING';
  end if;

  update public.submissions
  set status = case when p_approve then 'approved' else 'rejected' end,
      reviewed_at = now(),
      review_note = nullif(trim(coalesce(p_note, '')), ''),
      xp_awarded = case when p_approve then v_hw.xp else null end
  where user_id = p_user_id and homework_id = p_homework_id;

  if p_approve then
    return public.award_xp(p_user_id, v_hw.xp, v_hw.points);
  end if;
  return json_build_object('status', 'rejected');
end;
$$;

-- Belohnung im Shop kaufen: Punkte abziehen (XP bleiben).
create or replace function public.buy_reward(p_item_id text)
returns json
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid    uuid := auth.uid();
  v_price  int;
  v_points int;
begin
  if v_uid is null then
    raise exception 'NOT_LOGGED_IN';
  end if;

  select price into v_price from public.shop_items where id = p_item_id;
  if v_price is null then
    raise exception 'ITEM_NOT_FOUND';
  end if;

  if exists (select 1 from public.purchases where user_id = v_uid and item_id = p_item_id) then
    raise exception 'ALREADY_OWNED';
  end if;

  update public.profiles set points = points - v_price
  where id = v_uid and points >= v_price
  returning points into v_points;

  if v_points is null then
    raise exception 'NOT_ENOUGH_POINTS';
  end if;

  insert into public.purchases (user_id, item_id, price) values (v_uid, p_item_id, v_price);
  return json_build_object('points', v_points);
end;
$$;

-- Rangliste: Top N aller teilnehmenden Schüler/innen + die eigene Zeile (nur Vorname, Klasse, XP).
create or replace function public.get_leaderboard(p_limit int default 5)
returns table (pos bigint, first_name text, class_name text, total_xp int, is_me boolean)
language sql
stable
security definer
set search_path = ''
as $$
  with ranked as (
    select p.id, p.first_name, p.class_name, p.total_xp,
           rank() over (order by p.total_xp desc) as pos
    from public.profiles p
    where p.in_ranking and p.role = 'student'
  )
  select r.pos, r.first_name, r.class_name, r.total_xp, r.id = auth.uid()
  from ranked r
  where r.pos <= p_limit or r.id = auth.uid()
  order by r.pos;
$$;

-- ---------------------------------------------------------------------
-- 7. Lehrpersonen: Übersichten
-- Grundlage ist die Klassenliste (allowed_emails) – so erscheinen auch Personen,
-- die sich noch nie angemeldet haben, als "offen".
-- ---------------------------------------------------------------------

-- Pro Hausaufgabe: wie viele betroffen sind, wie viele bestätigt und wie viele eingereicht (wartend).
drop function if exists public.get_teacher_overview();
create or replace function public.get_teacher_overview()
returns table (homework_id text, total bigint, submitted bigint, pending bigint)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not public.is_teacher() then
    raise exception 'NOT_TEACHER';
  end if;
  return query
  select h.id, count(a.email),
         count(s.user_id) filter (where s.status = 'approved'),
         count(s.user_id) filter (where s.status = 'pending')
  from public.homework h
  left join public.allowed_emails a on a.role = 'student' and a.class_name = any (h.class_names)
  left join public.profiles p on p.email = a.email
  left join public.submissions s on s.user_id = p.id and s.homework_id = h.id
  group by h.id;
end;
$$;

-- Für eine Hausaufgabe: alle betroffenen Schüler/innen mit Abgabe-Status.
drop function if exists public.get_homework_status(text);
create or replace function public.get_homework_status(p_homework_id text)
returns table (user_id uuid, student_name text, class_name text, status text, submitted_at timestamptz,
               file_name text, file_path text, review_note text)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not public.is_teacher() then
    raise exception 'NOT_TEACHER';
  end if;
  return query
  select
    p.id,
    trim(coalesce(nullif(a.first_name, ''), p.first_name, split_part(a.email, '@', 1)) || ' ' ||
         coalesce(nullif(a.last_name, ''), p.last_name, '')),
    a.class_name,
    s.status,
    s.submitted_at,
    s.file_name,
    s.file_path,
    s.review_note
  from public.homework h
  join public.allowed_emails a on a.role = 'student' and a.class_name = any (h.class_names)
  left join public.profiles p on p.email = a.email
  left join public.submissions s on s.user_id = p.id and s.homework_id = h.id
  where h.id = p_homework_id
  order by s.submitted_at nulls first, a.class_name, a.last_name, a.first_name;
end;
$$;

-- Trello "Lehrpersonen Interface": alle Schüler/innen mit Punkten, Rang und Stand der Aufgaben.
create or replace function public.get_class_overview()
returns table (email text, student_name text, class_name text, registered boolean, level int, total_xp int,
               points int, rank bigint, done bigint, pending bigint, open bigint)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not public.is_teacher() then
    raise exception 'NOT_TEACHER';
  end if;
  return query
  with students as (
    select a.email, a.class_name,
           trim(coalesce(nullif(a.first_name, ''), p.first_name, split_part(a.email, '@', 1)) || ' ' ||
                coalesce(nullif(a.last_name, ''), p.last_name, '')) as student_name,
           p.id as user_id, coalesce(p.level, 1) as level, coalesce(p.total_xp, 0) as total_xp, coalesce(p.points, 0) as points
    from public.allowed_emails a
    left join public.profiles p on p.email = a.email
    where a.role = 'student'
  ),
  hw as (
    select s.email, h.id as homework_id, sub.status
    from students s
    join public.homework h on s.class_name = any (h.class_names)
    left join public.submissions sub on sub.user_id = s.user_id and sub.homework_id = h.id
  )
  select s.email, s.student_name, s.class_name, s.user_id is not null, s.level, s.total_xp, s.points,
         rank() over (order by s.total_xp desc),
         (select count(*) from hw where hw.email = s.email and hw.status = 'approved'),
         (select count(*) from hw where hw.email = s.email and hw.status = 'pending'),
         (select count(*) from hw where hw.email = s.email and (hw.status is null or hw.status = 'rejected'))
  from students s
  order by s.total_xp desc, s.student_name;
end;
$$;

-- Trello "Lehrpersonen Interface": pro Schüler/in, welche Aufgaben gelöst und welche offen sind.
create or replace function public.get_student_homework(p_email text)
returns table (homework_id text, subject text, module text, title text, due_at timestamptz, xp int,
               status text, submitted_at timestamptz)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not public.is_teacher() then
    raise exception 'NOT_TEACHER';
  end if;
  return query
  select h.id, h.subject, h.module, h.title, h.due_at, h.xp, s.status, s.submitted_at
  from public.allowed_emails a
  join public.homework h on a.class_name = any (h.class_names)
  left join public.profiles p on p.email = a.email
  left join public.submissions s on s.user_id = p.id and s.homework_id = h.id
  where a.email = lower(p_email) and a.role = 'student'
  order by h.due_at desc;
end;
$$;

-- Alles, was die Lehrperson noch bestätigen muss: Hausaufgaben-Abgaben und abgeschlossene Quests.
create or replace function public.get_pending_reviews()
returns table (kind text, item_id text, user_id uuid, student_name text, class_name text, title text,
               xp int, submitted_at timestamptz, file_name text, file_path text, proof_url text)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not public.is_teacher() then
    raise exception 'NOT_TEACHER';
  end if;
  return query
  select 'hausaufgabe'::text, h.id, p.id, trim(p.first_name || ' ' || p.last_name), p.class_name,
         h.subject || coalesce(' · ' || h.module, '') || ': ' || h.title, h.xp, s.submitted_at,
         s.file_name, s.file_path, null::text
  from public.submissions s
  join public.homework h on h.id = s.homework_id
  join public.profiles p on p.id = s.user_id
  where s.status = 'pending'
  union all
  select 'quest'::text, q.id, p.id, trim(p.first_name || ' ' || p.last_name), p.class_name,
         q.title, q.xp, uq.submitted_at, null::text, null::text, uq.proof_url
  from public.user_quests uq
  join public.quests q on q.id = uq.quest_id
  join public.profiles p on p.id = uq.user_id
  where uq.status = 'pending'
  order by 8;
end;
$$;

-- ---------------------------------------------------------------------
-- 8. Push-Nachrichten bei neuer Hausaufgabe
-- Die App speichert das Expo-Push-Token des Handys. Wird eine Hausaufgabe erstellt,
-- schickt die Datenbank (Erweiterung pg_net) über den Expo-Push-Dienst eine Nachricht
-- an alle Schüler/innen der betroffenen Klassen.
-- ---------------------------------------------------------------------
create extension if not exists pg_net with schema extensions;

create table if not exists public.push_tokens (
  token      text primary key,
  user_id    uuid not null references public.profiles (id) on delete cascade,
  updated_at timestamptz not null default now()
);
alter table public.push_tokens enable row level security;
-- Keine Policies: nur über save_push_token / remove_push_token erreichbar.

create or replace function public.save_push_token(p_token text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null then
    raise exception 'NOT_LOGGED_IN';
  end if;
  if p_token is null or p_token not like 'ExponentPushToken[%]' then
    raise exception 'INVALID_TOKEN';
  end if;
  -- Ein Handy gehört immer der Person, die zuletzt darauf angemeldet war.
  insert into public.push_tokens (token, user_id) values (p_token, auth.uid())
  on conflict (token) do update set user_id = excluded.user_id, updated_at = now();
end;
$$;

create or replace function public.remove_push_token(p_token text)
returns void
language sql
security definer
set search_path = ''
as $$
  delete from public.push_tokens where token = p_token and user_id = auth.uid();
$$;

create or replace function public.notify_new_homework()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_messages jsonb;
begin
  select jsonb_agg(jsonb_build_object(
    'to', t.token,
    'sound', 'default',
    'title', 'Neue Hausaufgabe: ' || new.subject || coalesce(' · ' || new.module, ''),
    'body', new.title || ' – bis ' || to_char(new.due_at at time zone 'Europe/Zurich', 'DD.MM. HH24:MI'),
    'data', jsonb_build_object('homeworkId', new.id)
  ))
  into v_messages
  from public.push_tokens t
  join public.profiles p on p.id = t.user_id
  where p.role = 'student' and p.class_name = any (new.class_names);

  if v_messages is not null then
    -- Expo nimmt bis 100 Nachrichten pro Anfrage – für unsere Klassen reicht eine.
    perform net.http_post(
      url := 'https://exp.host/--/api/v2/push/send',
      body := v_messages,
      headers := '{"Content-Type": "application/json", "Accept": "application/json"}'::jsonb
    );
  end if;
  return new;
exception when others then
  -- Ein Push-Fehler darf das Speichern der Hausaufgabe nie verhindern.
  raise warning 'Push fehlgeschlagen: %', sqlerrm;
  return new;
end;
$$;

drop trigger if exists homework_notify on public.homework;
create trigger homework_notify
  after insert on public.homework
  for each row execute function public.notify_new_homework();

-- ---------------------------------------------------------------------
-- 8b. Dateien (Supabase Storage, Bucket "dateien", nicht öffentlich)
--   aufgaben/<id>/<datei>        – Anhang einer Hausaufgabe (lädt die Lehrperson hoch, alle Angemeldeten lesen)
--   abgaben/<user-id>/<id>/<datei> – Abgabe (lädt die Person selbst hoch; lesen: sie selbst und Lehrpersonen)
-- Erlaubt: PDF, Word, PowerPoint, Excel, Text, ZIP, Bilder – max. 10 MB.
-- ---------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('dateien', 'dateien', false, 10485760, array[
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-powerpoint',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'text/plain',
  'application/zip',
  'application/x-zip-compressed',
  'image/png',
  'image/jpeg',
  'image/heic'
])
on conflict (id) do update
set public = excluded.public, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Dateien lesen" on storage.objects;
create policy "Dateien lesen" on storage.objects
  for select to authenticated
  using (
    bucket_id = 'dateien' and (
      (storage.foldername(name))[1] = 'aufgaben'
      or ((storage.foldername(name))[1] = 'abgaben'
          and ((storage.foldername(name))[2] = (select auth.uid())::text or (select public.is_teacher())))
    )
  );

drop policy if exists "Dateien hochladen" on storage.objects;
create policy "Dateien hochladen" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'dateien' and (
      ((storage.foldername(name))[1] = 'aufgaben' and (select public.is_teacher()))
      or ((storage.foldername(name))[1] = 'abgaben' and (storage.foldername(name))[2] = (select auth.uid())::text)
    )
  );

drop policy if exists "Dateien löschen" on storage.objects;
create policy "Dateien löschen" on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'dateien' and (
      ((storage.foldername(name))[1] = 'aufgaben' and (select public.is_teacher()))
      or ((storage.foldername(name))[1] = 'abgaben' and (storage.foldername(name))[2] = (select auth.uid())::text)
    )
  );

-- ---------------------------------------------------------------------
-- 8c. Quests (Trello: "Quest durchsuchen", "Quest annehmen", "Kaggle-Aufgabe verknüpfen")
-- Katalog-Quests für alle; Kaggle-Aufgaben, die jemand selbst verknüpft, sieht nur diese Person (und Lehrpersonen).
-- Abschluss melden → Lehrperson bestätigt → XP.
-- ---------------------------------------------------------------------
create table if not exists public.quests (
  id          text primary key default gen_random_uuid()::text,
  title       text not null check (length(trim(title)) > 0),
  subject     text not null,                    -- Fachgebiet, z. B. 'Programmieren'
  description text not null default '',
  minutes     int  not null default 60,         -- geschätzter Aufwand
  xp          int  not null default 100 check (xp between 20 and 500),
  xp_reason   text,                             -- Begründung der KI-Schätzung
  url         text,
  source      text not null default 'katalog' check (source in ('katalog', 'kaggle')),
  owner       uuid references public.profiles (id) on delete cascade, -- nur bei selbst verknüpften Kaggle-Aufgaben
  created_at  timestamptz not null default now()
);
alter table public.quests enable row level security;

drop policy if exists "Quests lesen" on public.quests;
create policy "Quests lesen" on public.quests
  for select to authenticated
  using (owner is null or owner = (select auth.uid()) or (select public.is_teacher()));
revoke insert, update, delete on public.quests from anon, authenticated;

create table if not exists public.user_quests (
  user_id      uuid not null references public.profiles (id) on delete cascade,
  quest_id     text not null references public.quests (id) on delete cascade,
  status       text not null default 'active' check (status in ('active', 'pending', 'approved', 'rejected')),
  accepted_at  timestamptz not null default now(),
  submitted_at timestamptz,
  proof_url    text,
  reviewed_at  timestamptz,
  review_note  text,
  primary key (user_id, quest_id)
);
alter table public.user_quests enable row level security;

drop policy if exists "Eigene Quests lesen" on public.user_quests;
create policy "Eigene Quests lesen" on public.user_quests
  for select to authenticated
  using (user_id = (select auth.uid()) or (select public.is_teacher()));
revoke insert, update, delete on public.user_quests from anon, authenticated;

-- Quest annehmen
create or replace function public.accept_quest(p_quest_id text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null then
    raise exception 'NOT_LOGGED_IN';
  end if;
  if not exists (select 1 from public.quests where id = p_quest_id and (owner is null or owner = auth.uid())) then
    raise exception 'QUEST_NOT_FOUND';
  end if;
  insert into public.user_quests (user_id, quest_id) values (auth.uid(), p_quest_id)
  on conflict (user_id, quest_id) do nothing;
  if not found then
    raise exception 'ALREADY_ACCEPTED';
  end if;
end;
$$;

-- Quest-Abschluss melden (mit Link als Nachweis, z. B. Kaggle-Zertifikat oder -Profil)
create or replace function public.submit_quest(p_quest_id text, p_proof_url text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if coalesce(trim(p_proof_url), '') !~ '^https?://' then
    raise exception 'PROOF_REQUIRED';
  end if;
  update public.user_quests
  set status = 'pending', proof_url = trim(p_proof_url), submitted_at = now(), reviewed_at = null, review_note = null
  where user_id = auth.uid() and quest_id = p_quest_id and status in ('active', 'rejected');
  if not found then
    raise exception 'QUEST_NOT_ACTIVE';
  end if;
end;
$$;

-- Angenommene Quest wieder abgeben (nur solange noch nichts bestätigt ist)
create or replace function public.abandon_quest(p_quest_id text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  delete from public.user_quests
  where user_id = auth.uid() and quest_id = p_quest_id and status in ('active', 'rejected', 'pending');
  delete from public.quests where id = p_quest_id and owner = auth.uid();
end;
$$;

-- KI-Schätzungen für Kaggle-Aufgaben (Entscheid 011). Schreibt NUR die Edge Function estimate-xp
-- (mit dem Server-Schlüssel). Über die App weder lesbar noch änderbar – so kann niemand die XP selbst setzen.
create table if not exists public.kaggle_estimates (
  user_id    uuid not null references public.profiles (id) on delete cascade,
  url        text not null,
  xp         int  not null check (xp between 20 and 500),
  minutes    int  not null,
  reason     text,
  created_at timestamptz not null default now(),
  primary key (user_id, url)
);
alter table public.kaggle_estimates enable row level security;
revoke all on public.kaggle_estimates from anon, authenticated;
-- Die Edge Function schreibt mit dem Server-Schlüssel (Rolle service_role) – neue Projekte vergeben das nicht automatisch.
grant select, insert, update, delete on public.kaggle_estimates to service_role;
-- Keine Policies: nur der Server-Schlüssel (Edge Function) kommt heran.

-- Kaggle-Aufgabe verknüpfen: legt eine eigene Quest an und nimmt sie gleich an.
-- Die XP kommen aus kaggle_estimates (vorher von estimate-xp berechnet), NICHT von der App.
-- Alte Version mit XP-Parametern entfernen, sonst bliebe sie aufrufbar (Schummel-Lücke).
drop function if exists public.add_kaggle_quest(text, text, int, int, text);
create or replace function public.add_kaggle_quest(p_url text, p_title text)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_id  text;
  v_url text := trim(coalesce(p_url, ''));
  v_est public.kaggle_estimates%rowtype;
begin
  if auth.uid() is null then
    raise exception 'NOT_LOGGED_IN';
  end if;
  if v_url !~* '^https://(www\.)?kaggle\.com/' then
    raise exception 'NOT_KAGGLE';
  end if;
  if coalesce(trim(p_title), '') = '' then
    raise exception 'TITLE_REQUIRED';
  end if;
  select * into v_est from public.kaggle_estimates where user_id = auth.uid() and url = v_url;
  if not found then
    raise exception 'ESTIMATE_MISSING';
  end if;
  insert into public.quests (title, subject, description, minutes, xp, xp_reason, url, source, owner)
  values (left(trim(p_title), 120), 'Kaggle', 'Selbst verknüpfte Kaggle-Aufgabe.',
          least(greatest(v_est.minutes, 15), 600), v_est.xp, left(v_est.reason, 200), v_url, 'kaggle', auth.uid())
  returning id into v_id;
  insert into public.user_quests (user_id, quest_id) values (auth.uid(), v_id);
  delete from public.kaggle_estimates where user_id = auth.uid() and url = v_url;
  return v_id;
end;
$$;

-- Lehrperson bestätigt oder lehnt einen Quest-Abschluss ab
create or replace function public.review_quest(p_user_id uuid, p_quest_id text, p_approve boolean, p_note text default null)
returns json
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_xp int;
begin
  if not public.is_teacher() then
    raise exception 'NOT_TEACHER';
  end if;
  if not exists (select 1 from public.user_quests where user_id = p_user_id and quest_id = p_quest_id and status = 'pending') then
    raise exception 'NOT_PENDING';
  end if;
  select xp into v_xp from public.quests where id = p_quest_id;
  update public.user_quests
  set status = case when p_approve then 'approved' else 'rejected' end,
      reviewed_at = now(),
      review_note = nullif(trim(coalesce(p_note, '')), '')
  where user_id = p_user_id and quest_id = p_quest_id;
  if p_approve then
    return public.award_xp(p_user_id, v_xp, greatest(5, round(v_xp / 4.0)::int));
  end if;
  return json_build_object('status', 'rejected');
end;
$$;

-- ---------------------------------------------------------------------
-- 9. Rechte auf Funktionen und Tabellen
-- ---------------------------------------------------------------------
-- Interne Funktionen: niemand darf sie direkt aufrufen
revoke execute on function public.handle_new_user() from public, anon, authenticated;
revoke execute on function public.notify_new_homework() from public, anon, authenticated;
revoke execute on function public.touch_updated_at() from public, anon, authenticated;
revoke execute on function public.homework_points() from public, anon, authenticated;
revoke execute on function public.award_xp(uuid, int, int) from public, anon, authenticated;

-- Funktionen nur für angemeldete Personen
revoke execute on function public.submit_homework(text, text, text) from public, anon;
revoke execute on function public.unsubmit_homework(text) from public, anon;
revoke execute on function public.review_submission(uuid, text, boolean, text) from public, anon;
revoke execute on function public.get_class_overview() from public, anon;
revoke execute on function public.get_student_homework(text) from public, anon;
revoke execute on function public.get_pending_reviews() from public, anon;
revoke execute on function public.accept_quest(text) from public, anon;
revoke execute on function public.submit_quest(text, text) from public, anon;
revoke execute on function public.abandon_quest(text) from public, anon;
revoke execute on function public.add_kaggle_quest(text, text) from public, anon;
revoke execute on function public.review_quest(uuid, text, boolean, text) from public, anon;
revoke execute on function public.buy_reward(text) from public, anon;
revoke execute on function public.get_leaderboard(int) from public, anon;
revoke execute on function public.is_teacher() from public, anon;
revoke execute on function public.my_class() from public, anon;
revoke execute on function public.get_teacher_overview() from public, anon;
revoke execute on function public.get_homework_status(text) from public, anon;
revoke execute on function public.save_push_token(text) from public, anon;
revoke execute on function public.remove_push_token(text) from public, anon;
grant execute on function public.submit_homework(text, text, text) to authenticated;
grant execute on function public.unsubmit_homework(text) to authenticated;
grant execute on function public.review_submission(uuid, text, boolean, text) to authenticated;
grant execute on function public.get_class_overview() to authenticated;
grant execute on function public.get_student_homework(text) to authenticated;
grant execute on function public.get_pending_reviews() to authenticated;
grant execute on function public.accept_quest(text) to authenticated;
grant execute on function public.submit_quest(text, text) to authenticated;
grant execute on function public.abandon_quest(text) to authenticated;
grant execute on function public.add_kaggle_quest(text, text) to authenticated;
grant execute on function public.review_quest(uuid, text, boolean, text) to authenticated;
grant execute on function public.buy_reward(text) to authenticated;
grant execute on function public.get_leaderboard(int) to authenticated;
grant execute on function public.is_teacher() to authenticated;
grant execute on function public.my_class() to authenticated;
grant execute on function public.get_teacher_overview() to authenticated;
grant execute on function public.get_homework_status(text) to authenticated;
grant execute on function public.save_push_token(text) to authenticated;
grant execute on function public.remove_push_token(text) to authenticated;

-- Leserechte für angemeldete Personen (neue Supabase-Projekte vergeben sie nicht mehr automatisch).
-- Was genau sichtbar ist, regeln die RLS-Policies oben (z. B. nur eigene Zeilen).
grant usage on schema public to authenticated;
grant select on public.profiles, public.homework, public.submissions, public.shop_items, public.purchases, public.quests, public.user_quests to authenticated;

-- ---------------------------------------------------------------------
-- 10. Startdaten (aus dem Figma-Prototyp)
-- ---------------------------------------------------------------------
insert into public.homework (id, subject, title, due_at, xp, points, task, bullets, class_names) values
  ('deutsch-aufsatz', 'Deutsch', 'Aufsatz schreiben', '2026-12-17 23:59 Europe/Zurich', 100, 25,
   'Schreibe eine Erörterung zum Thema: «Sollten Handys im Unterricht erlaubt sein?» Begründe deine Meinung mit Argumenten und Beispielen.',
   array['400–500 Wörter', 'Einleitung, Hauptteil und Schluss'], array['IM25b']),
  ('mathe-analysis-4', 'Mathematik', 'Analysis Serie 4', '2026-12-19 23:59 Europe/Zurich', 100, 25,
   'Löse die Aufgaben der Analysis Serie 4 und zeige jeweils deinen Lösungsweg.',
   array['Alle Aufgaben lösen', 'Lösungsweg zeigen'], array['IM25b'])
on conflict (id) do nothing;

-- Quest-Katalog (Kaggle-Lernkurse; Aufwand gemäss Kaggle-Kursangabe, gerundet)
insert into public.quests (id, title, subject, description, minutes, xp, url) values
  ('python-listen', 'Python Listen', 'Programmieren', 'Lerne im Kaggle-Pythonkurs, wie Listen funktionieren, und löse die Übungen.', 120, 250, 'https://www.kaggle.com/learn/python'),
  ('java', 'Programmieren lernen', 'Programmieren', 'Wähle auf Kaggle Learn einen Einsteigerkurs und schliesse ihn ab.', 300, 500, 'https://www.kaggle.com/learn'),
  ('intro-sql', 'Einführung in SQL', 'Datenbanken', 'SELECT, WHERE, GROUP BY und JOIN an echten Datensätzen üben.', 180, 300, 'https://www.kaggle.com/learn/intro-to-sql'),
  ('pandas', 'Daten mit Pandas', 'Daten & KI', 'Tabellen einlesen, filtern und zusammenfassen mit der Python-Bibliothek Pandas.', 240, 350, 'https://www.kaggle.com/learn/pandas'),
  ('data-viz', 'Daten visualisieren', 'Daten & KI', 'Diagramme mit Seaborn erstellen und Daten verständlich darstellen.', 240, 350, 'https://www.kaggle.com/learn/data-visualization'),
  ('intro-ml', 'Einführung in Machine Learning', 'Daten & KI', 'Dein erstes Modell trainieren und seine Genauigkeit prüfen.', 180, 400, 'https://www.kaggle.com/learn/intro-to-machine-learning')
on conflict (id) do nothing;

insert into public.shop_items (id, name, price, sort) values
  ('avatar', 'Avatar', 100, 1),
  ('rahmen', 'Profilrahmen', 200, 2),
  ('emote', 'Jubel-Emote', 300, 3),
  ('hintergrund', 'Profil-Hintergrund', 500, 4)
on conflict (id) do nothing;

-- ---------------------------------------------------------------------
-- Lehrperson freischalten (NICHT hier eintragen – Personendaten gehören nicht ins Git):
-- im Dashboard → Table Editor → allowed_emails → Insert row:
--   email = adresse@…, role = teacher, class_name = '' (leer), first_name, last_name
-- ---------------------------------------------------------------------

/**
 * App-Daten aus Supabase: Anmeldung, Profil, Hausaufgaben, Abgaben, Quests, Shop-Käufe.
 * Alle Screens holen ihre Daten über useAppData() – so zeigen alle dieselben Werte.
 *
 * XP und Punkte werden NUR auf dem Server geändert: Die Lehrperson bestätigt eine Abgabe oder Quest
 * (review_submission / review_quest in supabase/schema.sql), erst dann gibt es XP. Gekauft wird über buy_reward.
 */
import type { Session } from '@supabase/supabase-js';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import { removeFile, uploadFile, type PickedFile } from '@/lib/files';
import { getNotificationsEnabled, registerForPush, unregisterPush } from '@/lib/push';
import { scheduleReminders } from '@/lib/reminders';
import { supabase } from '@/lib/supabase';

export type Profile = {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  class_name: string;
  level: number;
  level_xp: number;
  total_xp: number;
  points: number;
  streak_days: number;
  in_ranking: boolean;
  role: 'student' | 'teacher';
  /** Wurde das Profil beim ersten Start ausgefüllt? */
  profile_completed: boolean;
};

export type Homework = {
  id: string;
  subject: string;
  /** Nur bei Informatik, z. B. "M426". */
  module: string | null;
  title: string;
  /** Abgabefrist als ISO-Zeit, z. B. "2026-12-17T22:59:00+00:00". */
  due_at: string;
  xp: number;
  points: number;
  task: string;
  bullets: string[];
  class_names: string[];
  created_by: string | null;
  updated_at: string;
  /** Anhang der Lehrperson (Pfad im Storage) und Original-Dateiname. */
  attachment_path: string | null;
  attachment_name: string | null;
  /** KI-Schätzung: Aufwand in Minuten und Begründung. */
  xp_minutes: number | null;
  xp_reason: string | null;
};

/** Was eine Lehrperson beim Erstellen/Ändern einer Hausaufgabe angibt. */
export type HomeworkInput = {
  subject: string;
  module: string | null;
  title: string;
  task: string;
  bullets: string[];
  due_at: string;
  class_names: string[];
  xp: number;
  xp_minutes: number | null;
  xp_reason: string | null;
  attachment_path: string | null;
  attachment_name: string | null;
};

/** pending = eingereicht (wartet auf Lehrperson), approved = bestätigt (XP erhalten), rejected = abgelehnt. */
export type SubmissionStatus = 'pending' | 'approved' | 'rejected';

export type Submission = {
  homework_id: string;
  status: SubmissionStatus;
  file_name: string;
  file_path: string | null;
  submitted_at: string;
  review_note: string | null;
};

export type Quest = {
  id: string;
  title: string;
  /** Fachgebiet, z. B. "Programmieren" */
  subject: string;
  description: string;
  minutes: number;
  xp: number;
  xp_reason: string | null;
  url: string | null;
  source: 'katalog' | 'kaggle';
  owner: string | null;
};

export type QuestStatus = 'active' | 'pending' | 'approved' | 'rejected';
export type UserQuest = { quest_id: string; status: QuestStatus; proof_url: string | null; review_note: string | null };

/** Zeile der Lehrer-Übersicht: betroffen, bestätigt, eingereicht (wartend). */
export type HomeworkOverviewRow = { homework_id: string; total: number; submitted: number; pending: number };

/** Abgabe-Status einer Person für eine Hausaufgabe (status = null → noch nichts abgegeben). */
export type HomeworkStatusRow = {
  user_id: string | null;
  student_name: string;
  class_name: string;
  status: SubmissionStatus | null;
  submitted_at: string | null;
  file_name: string | null;
  file_path: string | null;
  review_note: string | null;
};

/** Lehrperson: eine Schülerin / ein Schüler mit Punkten, Rang und Stand der Aufgaben. */
export type ClassOverviewRow = {
  email: string;
  student_name: string;
  class_name: string;
  registered: boolean;
  level: number;
  total_xp: number;
  points: number;
  rank: number;
  done: number;
  pending: number;
  open: number;
};

export type StudentHomeworkRow = {
  homework_id: string;
  subject: string;
  module: string | null;
  title: string;
  due_at: string;
  xp: number;
  status: SubmissionStatus | null;
  submitted_at: string | null;
};

/** Lehrperson: etwas, das noch bestätigt werden muss. */
export type PendingReview = {
  kind: 'hausaufgabe' | 'quest';
  item_id: string;
  user_id: string;
  student_name: string;
  class_name: string;
  title: string;
  xp: number;
  submitted_at: string;
  file_name: string | null;
  file_path: string | null;
  proof_url: string | null;
};

export type ShopItemRow = { id: string; name: string; price: number; sort: number };

export type LeaderboardRow = { pos: number; first_name: string; class_name: string; total_xp: number; is_me: boolean };

type AppData = {
  session: Session | null;
  /** true, solange beim Start geprüft wird, ob jemand angemeldet ist. */
  authLoading: boolean;
  profile: Profile | null;
  homework: Homework[];
  /** Eigene Abgaben pro Hausaufgabe (id → Abgabe). */
  submissions: Record<string, Submission>;
  quests: Quest[];
  /** Eigene Quests (id → Status). */
  myQuests: Record<string, UserQuest>;
  shopItems: ShopItemRow[];
  owned: string[];
  dataLoading: boolean;
  dataError: string | null;
  /** true, wenn die angemeldete Person eine Lehrperson ist. */
  isTeacher: boolean;
  refresh: () => Promise<void>;
  /** Datei hochladen und Hausaufgabe einreichen (XP gibt es nach Bestätigung durch die Lehrperson). */
  submitHomework: (homeworkId: string, file: PickedFile) => Promise<void>;
  /** Abgabe zurückziehen, solange sie noch nicht bestätigt ist. */
  unsubmitHomework: (homeworkId: string) => Promise<void>;
  buyReward: (itemId: string) => Promise<void>;
  setInRanking: (value: boolean) => Promise<void>;
  /** Profil ausfüllen (beim ersten Start oder "Profil bearbeiten"). */
  saveProfile: (firstName: string, lastName: string) => Promise<void>;
  acceptQuest: (questId: string) => Promise<void>;
  submitQuest: (questId: string, proofUrl: string) => Promise<void>;
  abandonQuest: (questId: string) => Promise<void>;
  /** Kaggle-Aufgabe verknüpfen. Die XP nimmt der Server aus seiner eigenen Schätzung (Entscheid 011). */
  addKaggleQuest: (url: string, title: string) => Promise<string>;
  /** Lehrperson: Hausaufgabe erstellen (ohne id) oder ändern (mit id), optional mit neuem Anhang. Gibt die id zurück. */
  saveHomework: (input: HomeworkInput, id?: string, attachment?: PickedFile | null) => Promise<string>;
  /** Lehrperson: Hausaufgabe löschen (inkl. Abgaben). */
  deleteHomework: (id: string) => Promise<void>;
  /** Lehrperson: Abgabe oder Quest bestätigen / ablehnen. */
  review: (item: Pick<PendingReview, 'kind' | 'item_id' | 'user_id'>, approve: boolean, note?: string) => Promise<void>;
  signOut: () => Promise<void>;
};

const AppDataContext = createContext<AppData | null>(null);

export function AppDataProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [homework, setHomework] = useState<Homework[]>([]);
  const [submissions, setSubmissions] = useState<Record<string, Submission>>({});
  const [quests, setQuests] = useState<Quest[]>([]);
  const [myQuests, setMyQuests] = useState<Record<string, UserQuest>>({});
  const [shopItems, setShopItems] = useState<ShopItemRow[]>([]);
  const [owned, setOwned] = useState<string[]>([]);
  const [dataLoading, setDataLoading] = useState(false);
  const [dataError, setDataError] = useState<string | null>(null);

  /** Lädt alle Daten einer Person vom Server. */
  const loadData = useCallback(async (userId: string) => {
    setDataLoading(true);
    setDataError(null);
    try {
      const [p, hw, sub, qs, uq, shop, pur] = await Promise.all([
        supabase.from('profiles').select('*').eq('id', userId).single(),
        supabase.from('homework').select('*').order('due_at'),
        supabase.from('submissions').select('homework_id, status, file_name, file_path, submitted_at, review_note').eq('user_id', userId),
        supabase.from('quests').select('*').order('created_at'),
        supabase.from('user_quests').select('quest_id, status, proof_url, review_note').eq('user_id', userId),
        supabase.from('shop_items').select('*').order('sort'),
        supabase.from('purchases').select('item_id'),
      ]);
      const firstError = p.error ?? hw.error ?? sub.error ?? qs.error ?? uq.error ?? shop.error ?? pur.error;
      if (firstError) throw firstError;
      const prof = p.data as Profile;
      const hwList = (hw.data ?? []) as Homework[];
      const subs = Object.fromEntries(((sub.data ?? []) as Submission[]).map((s) => [s.homework_id, s]));
      setProfile(prof);
      setHomework(hwList);
      setSubmissions(subs);
      setQuests((qs.data ?? []) as Quest[]);
      setMyQuests(Object.fromEntries(((uq.data ?? []) as UserQuest[]).map((q) => [q.quest_id, q])));
      setShopItems((shop.data ?? []) as ShopItemRow[]);
      setOwned((pur.data ?? []).map((x: { item_id: string }) => x.item_id));

      if (prof.role === 'student') {
        const notify = await getNotificationsEnabled();
        // Handy für Push-Nachrichten anmelden (neue Hausaufgabe) – läuft im Hintergrund, Fehler egal
        if (notify) registerForPush().catch(() => {});
        // Erinnerungen am Vortag für alles, was noch nicht eingereicht ist
        const open = hwList.filter((h) => !subs[h.id] || subs[h.id].status === 'rejected');
        scheduleReminders(
          open.map((h) => ({ id: h.id, label: subjectLabel(h), title: h.title, dueAt: h.due_at })),
          notify,
        );
      }
    } catch (e) {
      setDataError(e instanceof Error ? e.message : String((e as { message?: string }).message ?? e));
    } finally {
      setDataLoading(false);
    }
  }, []);

  /** Nach dem Abmelden alle persönlichen Daten aus dem Speicher entfernen. */
  const clearData = useCallback(() => {
    setProfile(null);
    setHomework([]);
    setSubmissions({});
    setQuests([]);
    setMyQuests({});
    setOwned([]);
    setDataError(null);
  }, []);

  // Anmeldestatus beobachten (Start, Login, Logout, Token-Erneuerung)
  // und dabei die Daten laden bzw. leeren.
  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((event, newSession) => {
      setSession(newSession);
      if (event === 'INITIAL_SESSION') setAuthLoading(false);
      if (!newSession) {
        clearData();
      } else if (event === 'INITIAL_SESSION' || event === 'SIGNED_IN') {
        // Supabase empfiehlt: keine weiteren Supabase-Aufrufe direkt im Callback → kurz verzögern
        const id = newSession.user.id;
        setTimeout(() => loadData(id), 0);
      }
    });
    return () => data.subscription.unsubscribe();
  }, [loadData, clearData]);

  const userId = session?.user.id;

  /** Lädt die Daten der angemeldeten Person neu (z. B. nach Abgabe oder Kauf). */
  const refresh = useCallback(async () => {
    if (userId) await loadData(userId);
  }, [userId, loadData]);

  /** Ruft eine Server-Funktion auf, wirft bei Fehler und lädt danach die Daten neu. */
  const rpcAndRefresh = useCallback(
    async (fn: string, args: Record<string, unknown>) => {
      const { data, error } = await supabase.rpc(fn, args);
      if (error) throw error;
      await refresh();
      return data;
    },
    [refresh],
  );

  const submitHomework = useCallback(
    async (homeworkId: string, file: PickedFile) => {
      if (!userId) throw new Error('NOT_LOGGED_IN');
      const oldPath = submissions[homeworkId]?.file_path; // z. B. abgelehnte Abgabe
      const path = await uploadFile(`abgaben/${userId}/${homeworkId}`, file);
      try {
        await rpcAndRefresh('submit_homework', { p_homework_id: homeworkId, p_file_name: file.name, p_file_path: path });
      } catch (e) {
        await removeFile(path); // Abgabe fehlgeschlagen → Datei wieder weg
        throw e;
      }
      if (oldPath && oldPath !== path) await removeFile(oldPath); // alte Datei wird nicht mehr gebraucht
    },
    [userId, submissions, rpcAndRefresh],
  );

  const unsubmitHomework = useCallback(
    async (homeworkId: string) => {
      const data = (await rpcAndRefresh('unsubmit_homework', { p_homework_id: homeworkId })) as { file_path: string | null } | null;
      await removeFile(data?.file_path);
    },
    [rpcAndRefresh],
  );

  const buyReward = useCallback(
    async (itemId: string) => {
      await rpcAndRefresh('buy_reward', { p_item_id: itemId });
    },
    [rpcAndRefresh],
  );

  const setInRanking = useCallback(
    async (value: boolean) => {
      if (!userId) return;
      const { error } = await supabase.from('profiles').update({ in_ranking: value }).eq('id', userId);
      if (error) throw error;
      await refresh();
    },
    [userId, refresh],
  );

  const saveProfile = useCallback(
    async (firstName: string, lastName: string) => {
      if (!userId) return;
      const { error } = await supabase
        .from('profiles')
        .update({ first_name: firstName.trim(), last_name: lastName.trim(), profile_completed: true })
        .eq('id', userId);
      if (error) throw error;
      await refresh();
    },
    [userId, refresh],
  );

  const acceptQuest = useCallback((questId: string) => rpcAndRefresh('accept_quest', { p_quest_id: questId }).then(() => {}), [rpcAndRefresh]);
  const submitQuest = useCallback(
    (questId: string, proofUrl: string) => rpcAndRefresh('submit_quest', { p_quest_id: questId, p_proof_url: proofUrl }).then(() => {}),
    [rpcAndRefresh],
  );
  const abandonQuest = useCallback((questId: string) => rpcAndRefresh('abandon_quest', { p_quest_id: questId }).then(() => {}), [rpcAndRefresh]);
  const addKaggleQuest = useCallback(
    async (url: string, title: string) => (await rpcAndRefresh('add_kaggle_quest', { p_url: url, p_title: title })) as string,
    [rpcAndRefresh],
  );

  const saveHomework = useCallback(
    async (input: HomeworkInput, id?: string, attachment?: PickedFile | null) => {
      let values = input;
      let uploaded: string | null = null;
      if (attachment) {
        uploaded = await uploadFile(`aufgaben/${id ?? 'neu'}`, attachment);
        values = { ...input, attachment_path: uploaded, attachment_name: attachment.name };
      }
      const query = id
        ? supabase.from('homework').update(values).eq('id', id).select('id').single()
        : supabase.from('homework').insert(values).select('id').single();
      const { data, error } = await query;
      if (error) {
        await removeFile(uploaded);
        throw error;
      }
      // Alter Anhang wurde ersetzt oder entfernt → Datei löschen
      const old = id ? homework.find((h) => h.id === id)?.attachment_path : null;
      if (old && old !== values.attachment_path) await removeFile(old);
      await refresh();
      return (data as { id: string }).id;
    },
    [homework, refresh],
  );

  const deleteHomework = useCallback(
    async (id: string) => {
      const old = homework.find((h) => h.id === id)?.attachment_path;
      const { error } = await supabase.from('homework').delete().eq('id', id);
      if (error) throw error;
      await removeFile(old);
      await refresh();
    },
    [homework, refresh],
  );

  const review = useCallback(
    async (item: Pick<PendingReview, 'kind' | 'item_id' | 'user_id'>, approve: boolean, note?: string) => {
      const { error } =
        item.kind === 'hausaufgabe'
          ? await supabase.rpc('review_submission', { p_user_id: item.user_id, p_homework_id: item.item_id, p_approve: approve, p_note: note ?? null })
          : await supabase.rpc('review_quest', { p_user_id: item.user_id, p_quest_id: item.item_id, p_approve: approve, p_note: note ?? null });
      if (error) throw error;
    },
    [],
  );

  const signOut = useCallback(async () => {
    // Handy abmelden, damit keine Nachrichten für diese Person mehr ankommen; Erinnerungen löschen
    await unregisterPush().catch(() => {});
    await scheduleReminders([], false);
    await supabase.auth.signOut();
  }, []);

  const isTeacher = profile?.role === 'teacher';

  const value = useMemo<AppData>(
    () => ({
      session,
      authLoading,
      profile,
      homework,
      submissions,
      quests,
      myQuests,
      shopItems,
      owned,
      dataLoading,
      dataError,
      isTeacher,
      refresh,
      submitHomework,
      unsubmitHomework,
      buyReward,
      setInRanking,
      saveProfile,
      acceptQuest,
      submitQuest,
      abandonQuest,
      addKaggleQuest,
      saveHomework,
      deleteHomework,
      review,
      signOut,
    }),
    [session, authLoading, profile, homework, submissions, quests, myQuests, shopItems, owned, dataLoading, dataError, isTeacher, refresh, submitHomework, unsubmitHomework, buyReward, setInRanking, saveProfile, acceptQuest, submitQuest, abandonQuest, addKaggleQuest, saveHomework, deleteHomework, review, signOut],
  );

  return <AppDataContext.Provider value={value}>{children}</AppDataContext.Provider>;
}

/** Zugriff auf die App-Daten in jedem Screen. */
export function useAppData() {
  const ctx = useContext(AppDataContext);
  if (!ctx) throw new Error('useAppData muss innerhalb von <AppDataProvider> verwendet werden.');
  return ctx;
}

/** Lädt die Rangliste (Top 5 + eigene Zeile) über die Server-Funktion get_leaderboard. */
export async function fetchLeaderboard(limit = 5): Promise<LeaderboardRow[]> {
  const { data, error } = await supabase.rpc('get_leaderboard', { p_limit: limit });
  if (error) throw error;
  return (data ?? []) as LeaderboardRow[];
}

const toNumber = <T extends Record<string, unknown>>(row: T, keys: (keyof T)[]) =>
  ({ ...row, ...Object.fromEntries(keys.map((k) => [k, Number(row[k] ?? 0)])) }) as T;

/** Lehrperson: Abgabe-Zahlen pro Hausaufgabe (Server-Funktion get_teacher_overview). */
export async function fetchTeacherOverview(): Promise<HomeworkOverviewRow[]> {
  const { data, error } = await supabase.rpc('get_teacher_overview');
  if (error) throw error;
  return ((data ?? []) as HomeworkOverviewRow[]).map((r) => toNumber(r, ['total', 'submitted', 'pending']));
}

/** Lehrperson: wer eine Hausaufgabe abgegeben hat und wer nicht (Server-Funktion get_homework_status). */
export async function fetchHomeworkStatus(homeworkId: string): Promise<HomeworkStatusRow[]> {
  const { data, error } = await supabase.rpc('get_homework_status', { p_homework_id: homeworkId });
  if (error) throw error;
  return (data ?? []) as HomeworkStatusRow[];
}

/** Lehrperson: alle Schüler/innen mit Punkten, Rang und Stand der Aufgaben. */
export async function fetchClassOverview(): Promise<ClassOverviewRow[]> {
  const { data, error } = await supabase.rpc('get_class_overview');
  if (error) throw error;
  return ((data ?? []) as ClassOverviewRow[]).map((r) => toNumber(r, ['rank', 'done', 'pending', 'open']));
}

/** Lehrperson: Aufgaben einer Schülerin / eines Schülers mit Status. */
export async function fetchStudentHomework(email: string): Promise<StudentHomeworkRow[]> {
  const { data, error } = await supabase.rpc('get_student_homework', { p_email: email });
  if (error) throw error;
  return (data ?? []) as StudentHomeworkRow[];
}

/** Lehrperson: alles, was noch bestätigt werden muss. */
export async function fetchPendingReviews(): Promise<PendingReview[]> {
  const { data, error } = await supabase.rpc('get_pending_reviews');
  if (error) throw error;
  return (data ?? []) as PendingReview[];
}

/** Aktuelle Zeit, die sich jede Minute aktualisiert (für "noch 3 Std."-Anzeigen). */
export function useNow(intervalMs = 60_000) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), intervalMs);
    return () => clearInterval(timer);
  }, [intervalMs]);
  return now;
}

const pad = (n: number) => String(n).padStart(2, '0');

/** Frist kurz: "17.12" */
export function formatDue(dueAt: string): string {
  const d = new Date(dueAt);
  return `${pad(d.getDate())}.${pad(d.getMonth() + 1)}`;
}

/** Frist lang: "17.12.2026, 23:59" */
export function formatDueLong(dueAt: string): string {
  const d = new Date(dueAt);
  return `${pad(d.getDate())}.${pad(d.getMonth() + 1)}.${d.getFullYear()}, ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

/** Zeit bis zur Frist in Worten, z. B. "noch 3 Tage", "noch 5 Std.", "abgelaufen". */
export function timeLeft(dueAt: string, now: number): { label: string; state: 'ok' | 'soon' | 'over' } {
  const ms = new Date(dueAt).getTime() - now;
  if (ms <= 0) return { label: 'Frist abgelaufen', state: 'over' };
  const minutes = Math.floor(ms / 60000);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);
  if (days >= 2) return { label: `noch ${days} Tage`, state: 'ok' };
  if (days === 1) return { label: `noch 1 Tag ${hours - 24} Std.`, state: 'soon' };
  if (hours >= 1) return { label: `noch ${hours} Std.`, state: 'soon' };
  return { label: `noch ${Math.max(minutes, 1)} Min.`, state: 'soon' };
}

/** Anzeige-Name eines Fachs, z. B. "Informatik · M426". */
export function subjectLabel(h: Pick<Homework, 'subject' | 'module'>): string {
  return h.module ? `${h.subject} · ${h.module}` : h.subject;
}

/** Status einer Abgabe in Worten. */
export const STATUS_LABEL: Record<SubmissionStatus | QuestStatus, string> = {
  active: 'Angenommen',
  pending: 'Eingereicht',
  approved: 'Erledigt',
  rejected: 'Abgelehnt',
};

/**
 * Feste Inhalte, die (noch) nicht in der Datenbank stehen:
 * Bilder/Icons pro Fach und Shop-Artikel und Texte im BZZ-Pass.
 * Profile, Hausaufgaben, Quests, XP, Punkte, Rangliste und Käufe kommen aus Supabase (src/data/app-data.tsx).
 */
import type { IconName } from '@/components/icon';

/** XP, die man pro Level braucht – muss zur Datenbank-Funktion award_xp passen (1000). */
export const XP_PER_LEVEL = 1000;

/** Fachsymbole aus Figma (40 px in der Liste, 32 px im Pop-up). Unbekannte Fächer: null → Buch-Symbol (SubjectIcon). */
const SUBJECT_ICONS: Record<string, { list: IconName; small: IconName }> = {
  Deutsch: { list: 'subjectDeutsch40', small: 'subjectDeutsch32' },
  Mathematik: { list: 'subjectMathematik40', small: 'subjectMathematik40' },
};

export function subjectIcon(subject: string) {
  return SUBJECT_ICONS[subject] ?? null;
}

/** Belohnungen im Levelpfad, relativ zum aktuellen Level (+1, +2, +3). */
export const passRewards = {
  next: 'Lernstar-Abzeichen',
  plus2: 'Neuer Profilrahmen',
  plus3: 'Überraschung',
};

/** Bilder der Shop-Belohnungen (passend zu den IDs in der Tabelle shop_items). */
export const shopImages: Record<string, number> = {
  avatar: require('@/assets/images/shop/avatar.png'),
  rahmen: require('@/assets/images/shop/profilrahmen.png'),
  emote: require('@/assets/images/shop/jubel-emote.png'),
  hintergrund: require('@/assets/images/shop/profil-hintergrund.png'),
};

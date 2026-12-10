/**
 * Fächer, Informatik-Module und Klassen, aus denen Lehrpersonen beim Erstellen
 * einer Hausaufgabe auswählen.
 * Quelle: Kursliste IM25b (Herbstsemester 2025/26) und Modulliste der IMS.
 * Fächer nur mit dem Namen vor dem Komma; IDAF-Kurse und Französisch/Delf weggelassen (Entscheid 007).
 */

export const SUBJECTS = [
  'Deutsch',
  'Englisch',
  'Finanz- und Rechnungswesen',
  'Französisch',
  'Geschichte und Politik',
  'Informatik',
  'Mathematik',
  'Projekte Wirtschaft und Recht',
  'Spanisch',
  'Sport',
  'Technik und Umwelt',
  'Wirtschaft und Recht',
] as const;

/** Fach, bei dem zusätzlich ein Modul gewählt wird (nur für IMS-Klassen). */
export const INFORMATIK = 'Informatik';

/** Informatik-Module (ICT-Modulbaukasten). */
export const IT_MODULES: { id: string; name: string }[] = [
  { id: 'M114', name: 'Codierungs-, Kompressions- und Verschlüsselungsverfahren einsetzen' },
  { id: 'M117', name: 'Informatik- und Netzinfrastruktur für ein kleines Unternehmen realisieren' },
  { id: 'M162', name: 'Daten analysieren und modellieren' },
  { id: 'M164', name: 'Datenbanken erstellen und Daten einfügen' },
  { id: 'M165', name: 'NoSQL-Datenbanken einsetzen' },
  { id: 'M231', name: 'Datenschutz und Datensicherheit anwenden' },
  { id: 'M293', name: 'Webauftritt erstellen und veröffentlichen' },
  { id: 'M319', name: 'Applikationen entwerfen und implementieren' },
  { id: 'M322', name: 'Benutzerschnittstellen entwerfen und implementieren' },
  { id: 'M426', name: 'Software mit agilen Methoden entwickeln' },
  { id: 'M431', name: 'Aufträge im eigenen Berufsumfeld selbstständig durchführen' },
];

/** Klassen, für die Hausaufgaben erstellt werden können (muss zur Datenbank passen: homework_classes_check). */
export const CLASSES = ['IM25b', 'IM25a', 'IM26a', 'IM24b', 'IM24a'] as const;

/** IMS-Klassen (Informatikmittelschule) beginnen mit "IM" – nur sie haben Informatik-Module. */
export function isImsClass(className: string) {
  return className.toUpperCase().startsWith('IM');
}

/**
 * Design-Werte (Tokens) aus dem Figma-Prototyp V2 – exakt aus den Figma-Variablen ausgelesen.
 * Alle Screens sollen nur diese Konstanten benutzen, damit das Design einheitlich bleibt.
 *
 * Farben gibt es zweimal: hell (Figma) und dunkel (eigener Entwurf, Figma hat keinen Dunkelmodus).
 * In Screens die Farben NICHT direkt importieren, sondern über useColors() / createStyles()
 * aus src/components/theme.tsx holen – nur so wechseln sie beim Umschalten mit.
 */

export const LightColors = {
  background: '#F7F7F8', // --bzz-surface-247-247-248 (Seitenhintergrund, Icon-Boxen)
  card: '#FFFFFF', // --bzz-surface-255-255-255
  border: '#D1D5DB', // --bzz-stroke-209-213-219
  text: '#111111', // --bzz-text-17-17-17
  textSecondary: '#6B7280', // --bzz-text-107-114-128
  textMuted: '#666666', // --bzz-text-102-102-102 (Menü-Untertitel)
  progressFill: '#E5E7EB', // --bzz-surface-229-231-235 (Level-Balken, eigene Ranglisten-Zeile)
  segmentActive: '#E6E6E6', // --bzz-surface-230-230-230 (aktiver Umschalter, "Du bist hier")
  avatarBackground: '#F3F4F6', // --bzz-surface-243-244-246
  primary: '#000000', // schwarze Haupt-Buttons
  dark: '#111111', // dunkle Badges/Buttons (Premium, Warenkorb, Shop-Kaufen)
  onPrimary: '#FFFFFF',
  navActive: '#2C4DBE', // --navigation-active
  navActiveBackground: '#E8EEFF', // --navigation-active-background
  navInactive: '#646F82', // --navigation-inactive
  success: '#15803D', // "Bereit zur Abgabe", "Erledigt"
  successBackground: '#ECFDF3',
  warning: '#B45309', // "Frist bald vorbei"
  warningBackground: '#FEF3C7',
  danger: '#DC2626', // Abmelden, verpasste Frist
  dangerBackground: '#FEE2E2',
  overlay: 'rgba(17,17,17,0.4)', // Hintergrund hinter Pop-ups
  loginBackground: '#C9C9CE',
  loginAccent: '#0067B8',
  buttonInactive: '#CCCCCC',
} as const;

export type ColorPalette = { [K in keyof typeof LightColors]: string };

export const DarkColors: ColorPalette = {
  background: '#0F1115',
  card: '#1A1D23',
  border: '#2F343C',
  text: '#F3F4F6',
  textSecondary: '#9CA3AF',
  textMuted: '#A1A1AA',
  progressFill: '#3A404A',
  segmentActive: '#2F343C',
  avatarBackground: '#23272E',
  primary: '#F3F4F6', // helle Haupt-Buttons auf dunklem Grund
  dark: '#F3F4F6',
  onPrimary: '#111111',
  navActive: '#93A8FF',
  navActiveBackground: '#1E2A4F',
  navInactive: '#8B93A3',
  success: '#4ADE80',
  successBackground: '#12301F',
  warning: '#FBBF24',
  warningBackground: '#3A2C0B',
  danger: '#F87171',
  dangerBackground: '#3B1416',
  overlay: 'rgba(0,0,0,0.6)',
  loginBackground: '#0F1115',
  loginAccent: '#4BA3F0',
  buttonInactive: '#3A404A',
};

/** Schriften: Inter (fast überall) und Nunito (Shop-Überschriften). Geladen in src/app/_layout.tsx. */
export const Fonts = {
  regular: 'Inter_400Regular',
  medium: 'Inter_500Medium',
  semibold: 'Inter_600SemiBold',
  bold: 'Inter_700Bold',
  extrabold: 'Inter_800ExtraBold',
  black: 'Inter_900Black',
  nunitoExtraBold: 'Nunito_800ExtraBold',
  nunitoBlack: 'Nunito_900Black',
} as const;

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20, // Standard-Seitenrand im Figma
  xxl: 24,
} as const;

export const Radius = {
  sm: 8,
  md: 10,
  lg: 12,
  xl: 16,
  xxl: 20,
  pill: 100,
} as const;

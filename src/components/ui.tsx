/**
 * Wiederverwendbare UI-Bausteine – Masse, Farben und Schriften exakt aus dem Figma-Prototyp V2.
 * Neue Screens sollen diese Bausteine benutzen statt eigene Styles zu bauen.
 * Farben kommen aus dem Theme (hell/dunkel), siehe src/components/theme.tsx.
 */
import { Image } from 'expo-image';
import { router } from 'expo-router';
import type { ReactNode } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
  type StyleProp,
  type TextInputProps,
  type TextStyle,
  type ViewStyle,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Icon, type IconName } from '@/components/icon';
import { createStyles, useColors } from '@/components/theme';
import { Fonts, Radius, Spacing } from '@/constants/theme';
import { XP_PER_LEVEL } from '@/data/mock';

/** Seitenrahmen: grauer Hintergrund, sicherer Bereich oben, scrollbarer Inhalt. */
export function Screen({
  header,
  children,
  contentStyle,
}: {
  header?: ReactNode;
  children: ReactNode;
  contentStyle?: StyleProp<ViewStyle>;
}) {
  const ui = useUi();
  return (
    <SafeAreaView style={ui.screen} edges={['top']}>
      {header}
      <ScrollView contentContainerStyle={[ui.content, contentStyle]} keyboardShouldPersistTaps="handled">
        {children}
      </ScrollView>
    </SafeAreaView>
  );
}

/** Kopfzeile: links 40er-Element, Titel in der Mitte (Inter ExtraBold 20), rechts 40er-Element. */
export function Header({ title, left, right }: { title: string; left?: ReactNode; right?: ReactNode }) {
  const ui = useUi();
  return (
    <View style={ui.header}>
      <View style={ui.headerSide}>{left}</View>
      <Text style={ui.headerTitle}>{title}</Text>
      <View style={[ui.headerSide, { alignItems: 'flex-end' }]}>{right}</View>
    </View>
  );
}

/** Runder 40er-Button mit Icon, z. B. Zurück oder Filter. */
export function CircleButton({
  icon,
  iconSize = 16,
  onPress,
  dark,
  label,
}: {
  icon: IconName;
  iconSize?: number;
  onPress?: () => void;
  dark?: boolean;
  label: string;
}) {
  const ui = useUi();
  const c = useColors();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [ui.circle, dark && ui.circleDark, pressed && ui.pressed]}>
      <Icon name={icon} size={iconSize} color={dark ? c.onPrimary : undefined} />
    </Pressable>
  );
}

/** Zurück-Button; wenn es keinen Verlauf gibt, geht er zur Startseite. */
export function BackButton() {
  return (
    <CircleButton
      icon="chevronLeft"
      label="Zurück"
      onPress={() => (router.canGoBack() ? router.back() : router.replace('/(tabs)'))}
    />
  );
}

/** Weisse Karte mit Rand und runden Ecken (Radius 12, Padding 16). */
export function Card({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const ui = useUi();
  return <View style={[ui.card, style]}>{children}</View>;
}

/** Pill-Badge, z. B. "Bis 17.08", "+100 XP", "1 Neu". */
export function Badge({ label, style, textStyle }: { label: string; style?: StyleProp<ViewStyle>; textStyle?: StyleProp<TextStyle> }) {
  const ui = useUi();
  return (
    <View style={[ui.badge, style]}>
      <Text style={[ui.badgeText, textStyle]}>{label}</Text>
    </View>
  );
}

/** Graue 40er-Kachel mit Icon (Figma: icon-container). */
export function IconBox({ icon, iconSize = 19 }: { icon: IconName; iconSize?: number }) {
  const ui = useUi();
  return (
    <View style={ui.iconBox}>
      <Icon name={icon} size={iconSize} />
    </View>
  );
}

/**
 * Listenzeile als Karte: links Icon-Kachel (oder eigenes Element), Titel + Untertitel,
 * rechts optional ein Badge und – wenn anklickbar – ein Pfeil.
 */
export function ListRow({
  icon,
  leading,
  title,
  subtitle,
  subtitleColor,
  trailing,
  onPress,
  danger,
  showChevron,
  selected,
}: {
  icon?: IconName;
  leading?: ReactNode;
  title: string;
  subtitle?: string;
  subtitleColor?: string;
  trailing?: ReactNode;
  onPress?: () => void;
  danger?: boolean;
  showChevron?: boolean;
  /** Hervorgehoben (z. B. gewähltes Fach). */
  selected?: boolean;
}) {
  const ui = useUi();
  const c = useColors();
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      accessibilityRole={onPress ? 'button' : undefined}
      accessibilityState={selected !== undefined ? { selected } : undefined}
      style={({ pressed }) => [ui.card, ui.row, selected && ui.rowSelected, pressed && ui.pressed]}>
      <View style={ui.rowLeft}>
        {leading ?? (icon ? <IconBox icon={icon} /> : null)}
        <View style={ui.rowTexts}>
          <Text style={[ui.rowTitle, danger && { color: c.danger }]}>{title}</Text>
          {subtitle ? (
            <Text style={[ui.rowSubtitle, { color: danger ? c.danger : (subtitleColor ?? c.textSecondary) }]}>{subtitle}</Text>
          ) : null}
        </View>
      </View>
      <View style={ui.rowRight}>
        {trailing}
        {showChevron ?? !!onPress ? <Icon name="chevronRight" size={19} /> : null}
      </View>
    </Pressable>
  );
}

/** Level-Fortschritt: "LVL 14 — 700 / 1000 XP — LVL 15" mit Balken (Figma: progress-card). */
export function LevelBar({ level, levelXp, boxed = true }: { level: number; levelXp: number; boxed?: boolean }) {
  const ui = useUi();
  const progress = Math.min(levelXp / XP_PER_LEVEL, 1);
  return (
    <View style={ui.levelBar}>
      <View style={ui.levelLabels}>
        {boxed ? (
          <View style={ui.lvlBadge}>
            <Text style={ui.lvlText}>LVL {level}</Text>
          </View>
        ) : (
          <Text style={ui.lvlText}>LVL {level}</Text>
        )}
        <Text style={ui.levelXp}>
          {levelXp} / {XP_PER_LEVEL} XP
        </Text>
        <Text style={ui.lvlText}>LVL {level + 1}</Text>
      </View>
      <View style={ui.track}>
        <View style={[ui.fill, { width: `${progress * 100}%` }]} />
      </View>
    </View>
  );
}

/** Schwarzer Haupt-Button (Höhe 44, Radius 10). */
export function PrimaryButton({
  label,
  onPress,
  icon,
  disabled,
  busy,
}: {
  label: string;
  onPress?: () => void;
  icon?: IconName;
  disabled?: boolean;
  busy?: boolean;
}) {
  const ui = useUi();
  const c = useColors();
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || busy}
      accessibilityRole="button"
      accessibilityState={{ disabled: !!(disabled || busy), busy: !!busy }}
      style={({ pressed }) => [ui.primaryButton, (disabled || busy) && { opacity: 0.5 }, pressed && ui.pressed]}>
      {busy ? (
        <ActivityIndicator color={c.onPrimary} />
      ) : (
        <>
          {icon ? <Icon name={icon} size={16} color={c.onPrimary} /> : null}
          <Text style={ui.primaryButtonText}>{label}</Text>
        </>
      )}
    </Pressable>
  );
}

/** Heller Zweit-Button mit Rand (Höhe 40). Deaktiviert: grauer Hintergrund und graue Schrift. */
export function SecondaryButton({
  label,
  onPress,
  disabled,
  icon,
  danger,
}: {
  label: string;
  onPress?: () => void;
  disabled?: boolean;
  icon?: IconName;
  danger?: boolean;
}) {
  const ui = useUi();
  const c = useColors();
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      style={({ pressed }) => [ui.secondaryButton, disabled && ui.secondaryDisabled, pressed && ui.pressed]}>
      {icon ? <Icon name={icon} size={16} /> : null}
      <Text style={[ui.secondaryText, danger && { color: c.danger }, disabled && { color: c.textSecondary }]}>{label}</Text>
    </Pressable>
  );
}

/** Runder Avatar mit Anfangsbuchstaben. */
export function Avatar({
  name,
  size = 40,
  borderWidth = 1,
  style,
  textStyle,
}: {
  name: string;
  size?: number;
  borderWidth?: number;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
}) {
  const ui = useUi();
  return (
    <View style={[ui.avatar, { width: size, height: size, borderRadius: size / 2, borderWidth }, style]}>
      <Text style={[ui.avatarText, textStyle]}>{name.charAt(0).toUpperCase()}</Text>
    </View>
  );
}

/** Suchfeld (Figma: search-input). */
export function SearchField({
  value,
  onChangeText,
  placeholder,
}: {
  value: string;
  onChangeText: (text: string) => void;
  placeholder: string;
}) {
  const ui = useUi();
  const c = useColors();
  return (
    <View style={ui.search}>
      <Icon name="search16" size={16} />
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={c.textSecondary}
        style={ui.searchInput}
      />
    </View>
  );
}

/** Eingabefeld mit Beschriftung darüber (z. B. im Hausaufgaben-Formular). */
export function TextField({ label, hint, style, ...props }: TextInputProps & { label: string; hint?: string }) {
  const ui = useUi();
  const c = useColors();
  return (
    <View style={{ gap: 6 }}>
      <Text style={ui.fieldLabel}>{label}</Text>
      <TextInput
        placeholderTextColor={c.textSecondary}
        accessibilityLabel={label}
        {...props}
        style={[ui.field, props.multiline && ui.fieldMultiline, style]}
      />
      {hint ? <Text style={ui.fieldHint}>{hint}</Text> : null}
    </View>
  );
}

/** Auswählbarer Chip, z. B. eine Klasse. */
export function Chip({ label, selected, onPress }: { label: string; selected: boolean; onPress: () => void }) {
  const ui = useUi();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: selected }}
      style={({ pressed }) => [ui.chip, selected && ui.chipSelected, pressed && ui.pressed]}>
      <Text style={[ui.chipText, selected && ui.chipTextSelected]}>{label}</Text>
    </Pressable>
  );
}

/** Die BZZ-Münze (Währung für den Shop). Das Bild hat einen Hintergrund → abgerundete Ecken. */
export function Coin({ size }: { size: number }) {
  return (
    <Image
      source={require('@/assets/images/bzz-coin.webp')}
      style={{ width: size, height: size, borderRadius: size * 0.24 }}
      contentFit="cover"
      accessibilityLabel="BZZ-Münzen"
    />
  );
}

/** Platzhalter, solange Daten vom Server laden – oder Fehlermeldung mit "Nochmal versuchen". */
export function LoadingState({ error, onRetry }: { error?: string | null; onRetry?: () => void }) {
  const ui = useUi();
  const c = useColors();
  return (
    <View style={ui.loading}>
      {error ? (
        <>
          <Text style={ui.loadingText}>Daten konnten nicht geladen werden.</Text>
          {onRetry ? <SecondaryButton label="Nochmal versuchen" onPress={onRetry} /> : null}
        </>
      ) : (
        <ActivityIndicator color={c.text} />
      )}
    </View>
  );
}

/** Abschnitts-Überschrift in Grossbuchstaben, z. B. "SICHTBARKEIT". */
export function SectionLabel({ children }: { children: string }) {
  const ui = useUi();
  return <Text style={ui.sectionLabel}>{children.toUpperCase()}</Text>;
}

/** Gemeinsame Styles (z. B. ui.card, ui.row) für eigene Bausteine. */
export const useUi = createStyles((Colors) => ({
  screen: { flex: 1, backgroundColor: Colors.background },
  content: { paddingHorizontal: Spacing.xl, paddingBottom: Spacing.xxl, gap: Spacing.md },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.sm,
    minHeight: 56,
  },
  headerSide: { flex: 1, alignItems: 'flex-start' },
  headerTitle: { fontFamily: Fonts.extrabold, fontSize: 20, color: Colors.text },
  circle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  circleDark: { backgroundColor: Colors.dark, borderColor: Colors.dark },
  card: {
    backgroundColor: Colors.card,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.lg,
  },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  rowSelected: { borderColor: Colors.text, borderWidth: 1.5 },
  rowLeft: { flexDirection: 'row', alignItems: 'center', gap: Spacing.lg, flexShrink: 1 },
  rowTexts: { gap: 4, flexShrink: 1 },
  rowRight: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  rowTitle: { fontFamily: Fonts.bold, fontSize: 16, color: Colors.text },
  rowSubtitle: { fontFamily: Fonts.regular, fontSize: 13 },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: Radius.sm,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: { opacity: 0.7 },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: Radius.pill,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.background,
  },
  badgeText: { fontFamily: Fonts.bold, fontSize: 11, color: Colors.text },
  levelBar: { gap: Spacing.sm, paddingVertical: Spacing.sm },
  levelLabels: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  lvlBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.background,
  },
  lvlText: { fontFamily: Fonts.bold, fontSize: 12, color: Colors.text },
  levelXp: { fontFamily: Fonts.semibold, fontSize: 13, color: Colors.text },
  track: {
    height: 10,
    borderRadius: 5,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.background,
    overflow: 'hidden',
  },
  fill: { height: '100%', borderRadius: 5, backgroundColor: Colors.progressFill },
  primaryButton: {
    height: 44,
    flexDirection: 'row',
    gap: Spacing.sm,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.primary,
    borderRadius: Radius.md,
  },
  primaryButtonText: { fontFamily: Fonts.semibold, fontSize: 14, color: Colors.onPrimary },
  secondaryButton: {
    height: 40,
    flexDirection: 'row',
    gap: Spacing.sm,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.card,
  },
  secondaryDisabled: { backgroundColor: Colors.background },
  secondaryText: { fontFamily: Fonts.semibold, fontSize: 13, color: Colors.text },
  avatar: {
    borderColor: Colors.border,
    backgroundColor: Colors.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { fontFamily: Fonts.bold, fontSize: 18, color: Colors.text },
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.md,
  },
  searchInput: { flex: 1, paddingVertical: Spacing.md, fontFamily: Fonts.regular, fontSize: 14, color: Colors.text },
  fieldLabel: { fontFamily: Fonts.bold, fontSize: 13, color: Colors.text },
  field: {
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md,
    fontFamily: Fonts.regular,
    fontSize: 15,
    color: Colors.text,
  },
  fieldMultiline: { minHeight: 110, textAlignVertical: 'top' },
  fieldHint: { fontFamily: Fonts.regular, fontSize: 12, color: Colors.textSecondary },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: Radius.pill,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.card,
  },
  chipSelected: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  chipText: { fontFamily: Fonts.semibold, fontSize: 13, color: Colors.text },
  chipTextSelected: { color: Colors.onPrimary },
  sectionLabel: { fontFamily: Fonts.bold, fontSize: 14, color: Colors.textSecondary, paddingLeft: 4, paddingBottom: 4 },
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: Spacing.md, padding: Spacing.xl, backgroundColor: Colors.background },
  loadingText: { fontFamily: Fonts.regular, fontSize: 14, color: Colors.textSecondary, textAlign: 'center' },
}));

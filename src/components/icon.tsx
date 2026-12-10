/**
 * Icons und Bilder aus dem Figma-Prototyp (als Dateien in assets/ gespeichert).
 * SVGs werden mit expo-image angezeigt – das funktioniert auf iOS, Android und Web.
 *
 * Dunkelmodus: Die Figma-Icons sind dunkel gezeichnet. Im Dunkelmodus werden sie deshalb
 * hell eingefärbt (tintColor). Farbige Icons (Fächer, grüner Haken) bleiben, wie sie sind.
 */
import { Image, type ImageStyle } from 'expo-image';
import type { StyleProp } from 'react-native';

import { useTheme } from '@/components/theme';

export const IconSources = {
  // Navigation (Standard / aktiv)
  navHome: require('@/assets/icons/nav/home.svg'),
  navHomeActive: require('@/assets/icons/nav/home-active.svg'),
  navRangliste: require('@/assets/icons/nav/rangliste.svg'),
  navRanglisteActive: require('@/assets/icons/nav/rangliste-active.svg'),
  navPass: require('@/assets/icons/nav/pass.svg'),
  navPassActive: require('@/assets/icons/nav/pass-active.svg'),
  navQuests: require('@/assets/icons/nav/quests.svg'),
  navQuestsActive: require('@/assets/icons/nav/quests-active.svg'),
  navShop: require('@/assets/icons/nav/shop.svg'),
  navShopActive: require('@/assets/icons/nav/shop-active.svg'),
  navMenu: require('@/assets/icons/nav/menu.svg'),
  navMenuActive: require('@/assets/icons/nav/menu-active.svg'),
  // Allgemein
  award: require('@/assets/icons/ui/award.svg'),
  bell: require('@/assets/icons/ui/bell.svg'),
  book: require('@/assets/icons/ui/book.svg'),
  calendar: require('@/assets/icons/ui/calendar.svg'),
  check: require('@/assets/icons/ui/check.svg'),
  checkSuccess: require('@/assets/icons/ui/check-success.svg'),
  checkWhite: require('@/assets/icons/ui/check-white.svg'),
  chevronLeft: require('@/assets/icons/ui/chevron-left.svg'),
  chevronLeft19: require('@/assets/icons/ui/chevron-left-19.svg'),
  chevronRight: require('@/assets/icons/ui/chevron-right.svg'),
  chevronRight14: require('@/assets/icons/ui/chevron-right-14.svg'),
  compass: require('@/assets/icons/ui/compass.svg'),
  fileText: require('@/assets/icons/ui/file-text.svg'),
  flame: require('@/assets/icons/ui/flame.svg'),
  gift: require('@/assets/icons/ui/gift.svg'),
  legendMarker: require('@/assets/icons/ui/legend-marker.svg'),
  lock: require('@/assets/icons/ui/lock-keyhole.svg'),
  logOut: require('@/assets/icons/ui/log-out.svg'),
  search: require('@/assets/icons/ui/search.svg'),
  search16: require('@/assets/icons/ui/search-16.svg'),
  settings: require('@/assets/icons/ui/settings.svg'),
  shield: require('@/assets/icons/ui/shield.svg'),
  shoppingCart: require('@/assets/icons/ui/shopping-cart.svg'),
  sliders: require('@/assets/icons/ui/sliders.svg'),
  sparkles: require('@/assets/icons/ui/sparkles.svg'),
  sparkles24: require('@/assets/icons/ui/sparkles-24.svg'),
  upload: require('@/assets/icons/ui/upload.svg'),
  user: require('@/assets/icons/ui/user.svg'),
  users: require('@/assets/icons/ui/users.svg'),
  x: require('@/assets/icons/ui/x.svg'),
  // Fachsymbole (komplette 40er/32er Kacheln aus Figma)
  subjectDeutsch40: require('@/assets/icons/subjects/deutsch-40.svg'),
  subjectDeutsch32: require('@/assets/icons/subjects/deutsch-32.svg'),
  subjectMathematik40: require('@/assets/icons/subjects/mathematik-40.svg'),
} as const;

export type IconName = keyof typeof IconSources;

/** Icons mit eigener Farbe – werden im Dunkelmodus nicht eingefärbt. */
const KEEP_COLORS: ReadonlySet<IconName> = new Set<IconName>([
  'checkSuccess',
  'subjectDeutsch40',
  'subjectDeutsch32',
  'subjectMathematik40',
]);

/**
 * Zeigt ein Figma-Icon in fester Grösse an.
 * `darkTint`: Farbe im Dunkelmodus (Standard: Textfarbe). Im hellen Modus bleibt das Original.
 * `color`: feste Farbe in beiden Modi (z. B. Icon auf einem Haupt-Button).
 */
export function Icon({ name, size, width, height, style, darkTint, color }: {
  name: IconName;
  size?: number;
  width?: number;
  height?: number;
  style?: StyleProp<ImageStyle>;
  darkTint?: string;
  color?: string;
}) {
  const { isDark, colors } = useTheme();
  const tintColor = color ?? (isDark && !KEEP_COLORS.has(name) ? (darkTint ?? colors.text) : undefined);
  return (
    <Image
      source={IconSources[name]}
      style={[{ width: width ?? size ?? 20, height: height ?? size ?? 20 }, style]}
      contentFit="contain"
      tintColor={tintColor}
    />
  );
}

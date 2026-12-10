/**
 * Untere Navigation exakt nach Figma-Komponente "BZZ / Navigationselement":
 * 6 Ziele, Icon in 42×32-Fläche, aktiv blau (#2C4DBE) auf hellblauem Hintergrund (#E8EEFF),
 * Label Inter SemiBold 10.
 * Lehrpersonen sehen nur Home (= Unterricht) und Menü.
 */
import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { Pressable, Text, View } from 'react-native';

import { Icon, type IconName } from '@/components/icon';
import { useAppData } from '@/data/app-data';
import { createStyles, useColors } from '@/components/theme';
import { Fonts } from '@/constants/theme';

/** Icon und Label pro Route (Dateiname in src/app/(tabs)). */
const TEACHER_TABS = new Set(['index', 'menu']);

const TAB_CONFIG: Record<string, { label: string; icon: IconName; iconActive: IconName }> = {
  index: { label: 'Home', icon: 'navHome', iconActive: 'navHomeActive' },
  rangliste: { label: 'Rangliste', icon: 'navRangliste', iconActive: 'navRanglisteActive' },
  pass: { label: 'BZZ-Pass', icon: 'navPass', iconActive: 'navPassActive' },
  quests: { label: 'Quests', icon: 'navQuests', iconActive: 'navQuestsActive' },
  shop: { label: 'Shop', icon: 'navShop', iconActive: 'navShopActive' },
  menu: { label: 'Menü', icon: 'navMenu', iconActive: 'navMenuActive' },
};

export function BzzTabBar({ state, navigateToTab, insets }: BottomTabBarProps) {
  const { isTeacher } = useAppData();
  const Colors = useColors();
  const styles = useStyles();
  return (
    <View style={[styles.bar, { paddingBottom: Math.max(insets.bottom, 16) }]}>
      {state.routes.map((route, index) => {
        const config = TAB_CONFIG[route.name];
        if (!config || (isTeacher && !TEACHER_TABS.has(route.name))) return null;
        const active = state.index === index;
        const label = isTeacher && route.name === 'index' ? 'Unterricht' : config.label;
        return (
          <Pressable
            key={route.key}
            onPress={() => navigateToTab(route.key)}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            accessibilityLabel={label}
            style={styles.item}>
            <View style={[styles.iconArea, active && styles.iconAreaActive]}>
              <Icon name={active ? config.iconActive : config.icon} size={23} darkTint={active ? Colors.navActive : Colors.navInactive} />
            </View>
            <Text style={[styles.label, active && styles.labelActive]}>{label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const useStyles = createStyles((Colors) => ({
  bar: {
    flexDirection: 'row',
    backgroundColor: Colors.card,
    borderTopWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: 8,
    paddingTop: 4,
  },
  item: { flex: 1, height: 64, alignItems: 'center', justifyContent: 'center', gap: 5 },
  iconArea: { width: 42, height: 32, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  iconAreaActive: { backgroundColor: Colors.navActiveBackground },
  label: { fontFamily: Fonts.semibold, fontSize: 10, lineHeight: 14, color: Colors.navInactive },
  labelActive: { color: Colors.navActive },
}));

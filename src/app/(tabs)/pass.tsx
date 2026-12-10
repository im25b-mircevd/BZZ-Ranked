/**
 * BZZ-Pass (Figma: BZZ-Pass, Node 61:518).
 * Level-Fortschritt, Levelpfad mit Plattformen im Zickzack und Premium-Banner.
 * Sprint 1 (Dev2): Level aufsteigen – der Fortschritt kommt aus Supabase (useAppData).
 *
 * Der Levelpfad ist im Figma frei positioniert (390 px breit). Wir übernehmen die Positionen
 * und skalieren den Block, falls der Bildschirm schmaler ist.
 * TODO späterer Sprint: Belohnungen aus der Datenbank, Premium-Kauf.
 */
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Text, useWindowDimensions, View } from 'react-native';

import { Icon } from '@/components/icon';
import { BackButton, CircleButton, Header, LevelBar, LoadingState, PrimaryButton, Screen } from '@/components/ui';
import { createStyles, useColors } from '@/components/theme';
import { Fonts, Radius, Spacing, LightColors } from '@/constants/theme';
import { useAppData } from '@/data/app-data';
import { passRewards, XP_PER_LEVEL } from '@/data/mock';

const PATH_WIDTH = 390;
const PATH_HEIGHT = 432;

const platforms = {
  edge: require('@/assets/images/pass/platform-edge.svg'),
  edgeCurrent: require('@/assets/images/pass/platform-edge-current.svg'),
  surface: require('@/assets/images/pass/platform-surface.svg'),
  surfaceCurrent: require('@/assets/images/pass/platform-surface-current.svg'),
  surfaceNext: require('@/assets/images/pass/platform-surface-next.svg'),
};

export default function PassScreen() {
  const styles = useStyles();
  const Colors = useColors();
  const { profile, dataError, refresh } = useAppData();
  const { width } = useWindowDimensions();
  if (!profile) return <LoadingState error={dataError} onRetry={refresh} />;
  const level = profile.level;
  const missing = XP_PER_LEVEL - profile.level_xp;
  // Levelpfad auf schmalen Handys verkleinern, auf breiten Bildschirmen 1:1 lassen
  const scale = Math.min(1, width / PATH_WIDTH);

  return (
    <Screen
      header={
        <Header
          title="BZZ-Pass"
          left={<BackButton />}
          right={<CircleButton icon="shoppingCart" iconSize={18} dark label="Shop" onPress={() => router.push('/(tabs)/shop')} />}
        />
      }
      contentStyle={{ paddingHorizontal: 0, gap: 0 }}>
      <View style={styles.progress}>
        <LevelBar level={level} levelXp={profile.level_xp} boxed={false} />
        <Text style={styles.missing}>Noch {missing} XP bis zum nächsten Level.</Text>
      </View>

      <View style={{ height: PATH_HEIGHT * scale, alignItems: 'center' }}>
        <View style={[styles.path, { transform: [{ scale }] }, scale < 1 && { marginTop: (-PATH_HEIGHT * (1 - scale)) / 2 }]}>
          {/* Überschrift */}
          <View style={styles.pathHeading}>
            <Text style={styles.pathTitle}>Dein Levelpfad</Text>
            <View style={styles.legend}>
              <Icon name="legendMarker" size={6} />
              <Text style={styles.legendText}>{level - 1} Level geschafft</Text>
            </View>
          </View>

          {/* Verbindungslinien */}
          <Image source={require('@/assets/images/pass/completed-route.svg')} style={[styles.abs, { left: 92, top: 300, width: 78, height: 80 }]} />
          <Image source={require('@/assets/images/pass/upcoming-route.png')} style={[styles.abs, { left: 92, top: 62, width: 168, height: 238 }]} />

          {/* Plattformen: abgeschlossen (level-1), aktuell (level), nächste (+1), gesperrt (+2, +3) */}
          {/* Bei Level 1 gibt es noch kein abgeschlossenes Level → "Start" */}
          <Platform left={132} top={356} label={level > 1 ? level - 1 : 'Start'} edge="edge" surface="surface" completed />
          <Platform
            left={54}
            top={276}
            label={level}
            edge="edgeCurrent"
            surface="surfaceCurrent"
            current
            initial={profile.first_name.charAt(0)}
          />
          <Platform left={132} top={194} label={level + 1} edge="edge" surface="surfaceNext" />
          <Platform left={222} top={114} label={level + 2} edge="edge" surface="surface" locked />
          <Platform left={146} top={38} label={level + 3} edge="edge" surface="surface" locked />

          {/* Beschriftungen */}
          <View style={[styles.abs, { left: 236, top: 365, gap: 4 }]}>
            <Text style={styles.rewardTitle}>{level > 1 ? `Level ${level - 1}` : 'Start'}</Text>
            <Text style={styles.rewardSub}>Abgeschlossen</Text>
          </View>
          <View style={[styles.abs, { left: 158, top: 280, gap: 5 }]}>
            <Text style={styles.currentTitle}>
              {profile.first_name} · LVL {level}
            </Text>
            <View style={styles.hereBadge}>
              <Text style={styles.hereText}>Du bist hier</Text>
            </View>
          </View>
          <View style={[styles.abs, { left: 236, top: 195, width: 134, gap: 5 }]}>
            <View style={styles.nextBadge}>
              <Icon name="gift" size={14} />
              <Text style={styles.nextBadgeText}>NÄCHSTE BELOHNUNG</Text>
            </View>
            <Text style={styles.nextTitle}>{passRewards.next}</Text>
            <Text style={styles.rewardSub}>Ab Level {level + 1}</Text>
          </View>
          <View style={[styles.abs, { left: 36, top: 121, gap: 4 }]}>
            <Text style={[styles.rewardTitle, { color: Colors.textSecondary }]}>{passRewards.plus2}</Text>
            <Text style={styles.rewardSub}>Ab Level {level + 2}</Text>
          </View>
          <View style={[styles.abs, { left: 244, top: 44, gap: 4 }]}>
            <Text style={[styles.rewardTitle, { color: Colors.textSecondary }]}>{passRewards.plus3}</Text>
            <Text style={styles.rewardSub}>Ab Level {level + 3}</Text>
          </View>
        </View>
      </View>

      {/* Premium-Banner */}
      <View style={styles.premium}>
        <View style={styles.premiumTop}>
          <View style={{ width: 220, gap: 3 }}>
            <Text style={styles.premiumTitle}>BZZ Pass Premium</Text>
            <Text style={styles.premiumText}>10 kostenlose Level, exklusive Cosmetics und mehr Belohnungen.</Text>
          </View>
          <View style={styles.premiumBadge}>
            <Text style={styles.premiumBadgeText}>Premium</Text>
          </View>
        </View>
        {/* TODO späterer Sprint: Kauf umsetzen (Figma: "BZZ-Pass Premium") */}
        <PrimaryButton label="Jetzt kaufen – CHF 4.99" />
      </View>
    </Screen>
  );
}

/** Eine Level-Plattform (76×60) mit Nummer; aktuelle schwarz mit Avatar, abgeschlossene mit Haken. */
function Platform({
  left,
  top,
  label,
  edge,
  surface,
  current,
  completed,
  locked,
  initial = '',
}: {
  left: number;
  top: number;
  label: number | string;
  edge: keyof typeof platforms;
  surface: keyof typeof platforms;
  current?: boolean;
  completed?: boolean;
  locked?: boolean;
  /** Anfangsbuchstabe für den Avatar über der aktuellen Plattform. */
  initial?: string;
}) {
  const styles = useStyles();
  // Die Plattform-Bilder aus Figma sind immer hell bzw. schwarz → Schrift darauf in festen Farben (auch im Dunkelmodus)
  const color = current ? LightColors.onPrimary : locked ? LightColors.textSecondary : LightColors.text;
  const labelSize = typeof label === 'string' ? 13 : 18;
  return (
    <View style={[styles.abs, { left, top, width: 76, height: 60 }]}>
      <Image source={platforms[edge]} style={[styles.abs, { left: 0, top: 8, width: 76, height: 48 }]} />
      <Image source={platforms[surface]} style={[styles.abs, { left: 0, top: 0, width: 76, height: 48 }]} />
      {completed ? (
        <View style={styles.doneMarker}>
          <Icon name="checkWhite" size={11} color={LightColors.onPrimary} />
        </View>
      ) : null}
      {current ? (
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{initial}</Text>
        </View>
      ) : null}
      <Text style={[styles.platformLabel, { color, fontSize: labelSize, top: labelSize === 18 ? 12 : 15 }]}>{label}</Text>
    </View>
  );
}

const useStyles = createStyles((Colors) => ({
  progress: { paddingHorizontal: Spacing.xl, paddingTop: Spacing.md, gap: Spacing.xs, marginBottom: Spacing.xl },
  missing: { fontFamily: Fonts.regular, fontSize: 13, color: Colors.textSecondary },
  path: { width: PATH_WIDTH, height: PATH_HEIGHT },
  abs: { position: 'absolute' },
  pathHeading: {
    position: 'absolute',
    left: 20,
    top: 0,
    width: 350,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  pathTitle: { fontFamily: Fonts.bold, fontSize: 14, color: Colors.text },
  legend: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  legendText: { fontFamily: Fonts.regular, fontSize: 11, color: Colors.textSecondary },
  platformLabel: {
    position: 'absolute',
    left: 0,
    top: 12,
    width: 76,
    textAlign: 'center',
    fontFamily: Fonts.extrabold,
    fontSize: 18,
  },
  doneMarker: {
    position: 'absolute',
    left: 54,
    top: -2,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: LightColors.dark,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1,
  },
  avatar: {
    position: 'absolute',
    left: 20,
    top: -30,
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 2,
    borderColor: Colors.dark,
    backgroundColor: Colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { fontFamily: Fonts.bold, fontSize: 16, color: Colors.text },
  rewardTitle: { fontFamily: Fonts.semibold, fontSize: 12, color: Colors.text },
  rewardSub: { fontFamily: Fonts.regular, fontSize: 11, color: Colors.textSecondary },
  currentTitle: { fontFamily: Fonts.bold, fontSize: 14, color: Colors.text },
  hereBadge: { alignSelf: 'flex-start', backgroundColor: Colors.segmentActive, borderRadius: 6, paddingHorizontal: 8, paddingVertical: 4 },
  hereText: { fontFamily: Fonts.semibold, fontSize: 11, color: Colors.text },
  nextBadge: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  nextBadgeText: { fontFamily: Fonts.bold, fontSize: 10, color: Colors.textSecondary },
  nextTitle: { fontFamily: Fonts.bold, fontSize: 13, color: Colors.text },
  premium: {
    marginHorizontal: Spacing.xl,
    marginBottom: Spacing.lg,
    padding: 14,
    gap: Spacing.md,
    backgroundColor: Colors.card,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  premiumTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  premiumTitle: { fontFamily: Fonts.bold, fontSize: 14, color: Colors.text },
  premiumText: { fontFamily: Fonts.regular, fontSize: 12, color: Colors.textSecondary },
  premiumBadge: { backgroundColor: Colors.dark, borderRadius: 999, paddingHorizontal: 8, paddingVertical: 4 },
  premiumBadgeText: { fontFamily: Fonts.bold, fontSize: 11, color: Colors.onPrimary },
}));

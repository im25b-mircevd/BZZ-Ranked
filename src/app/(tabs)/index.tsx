/**
 * Home (Figma: bzz-ranked-home, Node 13:43).
 * Name, Streak, Glocke, Level-Fortschritt, Stern in Ringen und Einstiege zu Hausaufgaben, Externen Quests und Freunden.
 * Lehrpersonen sehen stattdessen ihre Unterrichts-Übersicht (src/components/teacher-home.tsx).
 */
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Icon } from '@/components/icon';
import { LevelUpNotice } from '@/components/level-up';
import { TeacherHome } from '@/components/teacher-home';
import { Avatar, Badge, LevelBar, ListRow, LoadingState, useUi } from '@/components/ui';
import { createStyles, useColors, useTheme } from '@/components/theme';
import { Fonts, Spacing } from '@/constants/theme';
import { useAppData } from '@/data/app-data';

export default function HomeScreen() {
  const { isTeacher } = useAppData();
  return isTeacher ? <TeacherHome /> : <StudentHome />;
}

function StudentHome() {
  const styles = useStyles();
  const ui = useUi();
  const Colors = useColors();
  const { isDark } = useTheme();
  const { profile, homework, submissions, dataError, refresh } = useAppData();
  if (!profile) return <LoadingState error={dataError} onRetry={refresh} />;

  // Offen = noch nicht eingereicht oder abgelehnt
  const openHomework = homework.filter((h) => !submissions[h.id] || submissions[h.id].status === 'rejected').length;

  return (
    <SafeAreaView style={ui.screen} edges={['top']}>
      <LevelUpNotice userId={profile.id} level={profile.level} />
      <View style={styles.page}>
        <View>
          {/* Kopfzeile: Avatar, Name, Streak, Benachrichtigungen */}
          <View style={styles.header}>
            <View style={styles.profile}>
              <Avatar name={profile.first_name} size={44} borderWidth={2} style={{ backgroundColor: Colors.background }} />
              <View style={{ gap: 2 }}>
                <Text style={styles.name}>{profile.first_name}</Text>
                <View style={styles.streak}>
                  <Icon name="flame" size={11} style={{ margin: 1.5 }} />
                  <Text style={styles.streakText}>{profile.streak_days} Tage Streak</Text>
                </View>
              </View>
            </View>
            {/* Glocke → Einstellungen (Erinnerungen vor der Frist und Push ein/aus) */}
            <Pressable style={styles.bell} accessibilityRole="button" accessibilityLabel="Benachrichtigungen" onPress={() => router.push('/einstellungen')}>
              <Icon name="bell" size={16} />
            </Pressable>
          </View>

          <View style={{ paddingHorizontal: Spacing.xl }}>
            <LevelBar level={profile.level} levelXp={profile.level_xp} />
          </View>
        </View>

        {/* Stern in zwei Ringen wie im Prototyp */}
        <View style={styles.mascot}>
          <Image source={require('@/assets/images/home/outer-ring.png')} style={styles.outerRing} />
          <Image source={require('@/assets/images/home/inner-ring.svg')} style={styles.innerRing} />
          <Image source={require('@/assets/images/home/star.svg')} style={styles.star} contentFit="contain" tintColor={isDark ? Colors.text : undefined} />
        </View>

        <View style={styles.menu}>
          <ListRow
            icon="book"
            title="Hausaufgaben"
            subtitle="Lernaufgaben für heute"
            subtitleColor={Colors.text}
            trailing={openHomework > 0 ? <Badge label={`${openHomework} Neu`} style={{ paddingHorizontal: 8 }} /> : undefined}
            onPress={() => router.push('/(tabs)/quests')}
          />
          <ListRow
            icon="compass"
            title="Externe Quests"
            subtitle="Verdiene zusätzliche XP!"
            subtitleColor={Colors.text}
            onPress={() => router.push({ pathname: '/(tabs)/quests', params: { tab: 'extern' } })}
          />
          {/* TODO späterer Sprint: Freunde-Screen */}
          <ListRow icon="users" title="Freunde" subtitle="3 Freunde gerade online" subtitleColor={Colors.text} showChevron />
        </View>
      </View>
    </SafeAreaView>
  );
}

const useStyles = createStyles((Colors) => ({
  page: { flex: 1, justifyContent: 'space-between' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.sm,
    marginBottom: Spacing.md,
  },
  profile: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  name: { fontFamily: Fonts.bold, fontSize: 16, color: Colors.text },
  streak: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  streakText: { fontFamily: Fonts.semibold, fontSize: 12, color: Colors.text },
  bell: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mascot: { alignSelf: 'center', width: 180, height: 180, alignItems: 'center', justifyContent: 'center', marginVertical: Spacing.md },
  outerRing: { position: 'absolute', width: 180, height: 180 },
  innerRing: { position: 'absolute', width: 140, height: 140 },
  star: { width: 64, height: 64 },
  menu: { gap: Spacing.md, paddingHorizontal: Spacing.xl, paddingBottom: Spacing.xl },
}));

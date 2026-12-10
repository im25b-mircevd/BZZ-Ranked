/**
 * Menü (Figma: bzz-settings-main, Node 41:8).
 * Profilkarte + Einstiege zu Profil, Einstellungen, Datenschutz, Abmelden.
 * Sprint 1 (Dev1): Profil erstellen.
 */
import Constants from 'expo-constants';
import { router } from 'expo-router';
import { Text, View } from 'react-native';

import { Avatar, Header, ListRow, LoadingState, Screen } from '@/components/ui';
import { createStyles, useColors } from '@/components/theme';
import { Fonts, Radius, Spacing } from '@/constants/theme';
import { useAppData } from '@/data/app-data';

export default function MenuScreen() {
  const styles = useStyles();
  const Colors = useColors();
  const { profile, signOut, dataError, refresh } = useAppData();
  if (!profile) return <LoadingState error={dataError} onRetry={refresh} />;

  return (
    <Screen header={<Header title="Einstellungen" />} contentStyle={{ paddingTop: Spacing.xl, flexGrow: 1 }}>
      <View style={styles.profile}>
        <Avatar
          name={profile.first_name}
          size={64}
          borderWidth={2}
          style={{ backgroundColor: Colors.background }}
          textStyle={{ fontFamily: Fonts.extrabold, fontSize: 24 }}
        />
        <View style={{ flex: 1, gap: 2 }}>
          <Text style={styles.name}>
            {profile.first_name} {profile.last_name}
          </Text>
          <Text style={styles.email}>{profile.email}</Text>
          <View style={styles.classBadge}>
            <Text style={styles.classText}>{profile.role === 'teacher' ? 'Lehrperson' : `Klasse ${profile.class_name}`}</Text>
          </View>
        </View>
      </View>

      <View style={{ gap: Spacing.md, marginTop: Spacing.sm }}>
        <ListRow
          icon="user"
          title="Profil bearbeiten"
          subtitle="Anzeigename und Nachname anpassen"
          subtitleColor={Colors.textMuted}
          onPress={() => router.push('/profil')}
        />
        <ListRow
          icon="settings"
          title="Einstellungen"
          subtitle="Benachrichtigungen, Sprache & Modus"
          subtitleColor={Colors.textMuted}
          onPress={() => router.push('/einstellungen')}
        />
        <ListRow
          icon="shield"
          title="Datenschutz"
          subtitle="Privatsphäre und Kontoeinstellungen"
          subtitleColor={Colors.textMuted}
          onPress={() => router.push('/datenschutz')}
        />
        <ListRow icon="logOut" title="Abmelden" subtitle="Sitzung sicher beenden" danger onPress={async () => {
            await signOut();
            router.replace('/login');
          }} />
      </View>

      <Text style={styles.version}>BZZ Ranked v{Constants.expoConfig?.version ?? '0.1.0'}</Text>
    </Screen>
  );
}

const useStyles = createStyles((Colors) => ({
  profile: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.lg,
    padding: Spacing.lg,
    backgroundColor: Colors.card,
    borderRadius: Radius.xl,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  name: { fontFamily: Fonts.extrabold, fontSize: 18, color: Colors.text },
  email: { fontFamily: Fonts.regular, fontSize: 13, color: Colors.textMuted },
  classBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.background,
  },
  classText: { fontFamily: Fonts.bold, fontSize: 11, color: Colors.text },
  version: { marginTop: 'auto', paddingTop: Spacing.xxl, textAlign: 'center', fontFamily: Fonts.medium, fontSize: 12, color: Colors.textMuted },
}));

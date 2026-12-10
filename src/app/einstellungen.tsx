/**
 * Einstellungen (Figma: bzz-settings-einstellungen, Node 41:160).
 * - Benachrichtigungen: Push-Nachricht bei neuer Hausaufgabe (src/lib/push.ts), auf dem Gerät gespeichert.
 * - Dunkelmodus: hell / dunkel / wie das Handy (src/components/theme.tsx), auf dem Gerät gespeichert.
 * - Ton: noch nur Anzeige.
 */
import { useEffect, useState } from 'react';
import { Platform, Text, View } from 'react-native';

import { createStyles, useTheme, type ThemeMode } from '@/components/theme';
import { ToggleRow } from '@/components/toggle-row';
import { BackButton, Chip, Header, ListRow, Screen } from '@/components/ui';
import { Fonts, Spacing } from '@/constants/theme';
import { useAppData } from '@/data/app-data';
import { getNotificationsEnabled, registerForPush, setNotificationsEnabled, type PushResult } from '@/lib/push';

const PUSH_HINTS: Record<Exclude<PushResult, 'ok'>, string> = {
  web: 'Im Browser gibt es keine Push-Nachrichten – nur in der App auf dem Handy.',
  simulator: 'Push-Nachrichten gehen nur auf einem echten Handy.',
  denied: 'Mitteilungen sind blockiert. Erlaube sie in den Handy-Einstellungen für diese App.',
  'no-project': 'Push ist in dieser App-Version noch nicht eingerichtet (EAS-Projekt fehlt).',
  error: 'Anmeldung für Push hat nicht geklappt. Versuch es später nochmal.',
};

const MODES: { mode: ThemeMode; label: string }[] = [
  { mode: 'system', label: 'Wie das Handy' },
  { mode: 'light', label: 'Hell' },
  { mode: 'dark', label: 'Dunkel' },
];

export default function EinstellungenScreen() {
  const styles = useStyles();
  const { mode, isDark, setMode } = useTheme();
  const { isTeacher } = useAppData();
  const [notifications, setNotifications] = useState(true);
  const [pushHint, setPushHint] = useState<string | null>(null);
  const [sound, setSound] = useState(true);

  useEffect(() => {
    getNotificationsEnabled().then(setNotifications);
  }, []);

  async function toggleNotifications(value: boolean) {
    setNotifications(value);
    setPushHint(null);
    await setNotificationsEnabled(value);
    if (value) {
      const result = await registerForPush();
      if (result !== 'ok') setPushHint(PUSH_HINTS[result]);
    }
  }

  return (
    <Screen header={<Header title="Einstellungen" left={<BackButton />} />}>
      {!isTeacher ? (
        <>
          <ToggleRow
            title="Benachrichtigungen"
            subtitle="Nachricht aufs Handy bei neuer Hausaufgabe"
            value={notifications}
            onChange={toggleNotifications}
          />
          {pushHint || (Platform.OS === 'web' && notifications) ? (
            <Text style={styles.hint}>{pushHint ?? PUSH_HINTS.web}</Text>
          ) : null}
        </>
      ) : null}
      {/* TODO: Sprachauswahl (Figma: "BZZ – Sprache") */}
      <ListRow
        title="Sprache"
        subtitle="App-Sprache auswählen"
        trailing={<Text style={styles.value}>Deutsch</Text>}
        showChevron
      />
      <ToggleRow
        title="Dunkelmodus"
        subtitle={mode === 'system' ? 'Folgt gerade der Einstellung vom Handy' : 'Dunkles Farbschema aktivieren'}
        value={isDark}
        onChange={(value) => setMode(value ? 'dark' : 'light')}
      />
      <View style={styles.modes}>
        {MODES.map((m) => (
          <Chip key={m.mode} label={m.label} selected={mode === m.mode} onPress={() => setMode(m.mode)} />
        ))}
      </View>
      <ToggleRow title="Ton" subtitle="Soundeffekte bei Quest-Abschluss" value={sound} onChange={setSound} />
    </Screen>
  );
}

const useStyles = createStyles((c) => ({
  value: { fontFamily: Fonts.medium, fontSize: 13, color: c.textSecondary },
  hint: { fontFamily: Fonts.regular, fontSize: 12, color: c.textSecondary, paddingHorizontal: Spacing.xs },
  modes: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm, marginTop: -Spacing.xs },
}));

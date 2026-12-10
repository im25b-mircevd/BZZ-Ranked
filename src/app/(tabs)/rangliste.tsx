/**
 * Rangliste (Figma: bzz-ranked-leaderboard, Node 26:4).
 * Die eigene Zeile bleibt unten hervorgehoben sichtbar (Bedürfnis aus der Customer Journey).
 * Teilnahme ist freiwillig – siehe Datenschutz (Erkenntnis aus dem Usability-Test).
 *
 * Daten: Server-Funktion get_leaderboard (Top 5 + eigene Zeile, nur Vorname/Klasse/XP).
 * TODO späterer Sprint: Filter/Sortierung (Figma hat Filter-Screens), Profile antippen.
 */
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';

import { Icon } from '@/components/icon';
import { Avatar, BackButton, CircleButton, Header, Screen, SearchField } from '@/components/ui';
import { createStyles, useColors } from '@/components/theme';
import { Fonts, Radius, Spacing } from '@/constants/theme';
import { fetchLeaderboard, useAppData, type LeaderboardRow } from '@/data/app-data';
import { errorMessage } from '@/lib/supabase';

type RankEntry = { rank: number | null; name: string; className: string; xp: number };

export default function RanglisteScreen() {
  const styles = useStyles();
  const Colors = useColors();
  const { profile } = useAppData();
  const [rows, setRows] = useState<LeaderboardRow[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState('');

  // Bei jedem Öffnen des Tabs neu laden (XP können sich geändert haben)
  useFocusEffect(
    useCallback(() => {
      let active = true;
      fetchLeaderboard(5)
        .then((data) => active && (setRows(data), setError(null)))
        .catch((e) => active && setError(errorMessage(e)));
      return () => {
        active = false;
      };
    }, []),
  );

  const others = (rows ?? []).filter((r) => !r.is_me);
  const meRow = rows?.find((r) => r.is_me);
  const myTopRank = meRow && meRow.pos <= 5;
  const visible = (rows ?? [])
    .filter((r) => r.pos <= 5)
    .filter((r) => r.first_name.toLowerCase().includes(query.trim().toLowerCase()));

  return (
    <Screen
      header={<Header title="Rangliste" left={<BackButton />} right={<CircleButton icon="sliders" iconSize={18} label="Filter" />} />}
      contentStyle={{ gap: 0 }}>
      <SearchField value={query} onChangeText={setQuery} placeholder="Person auswählen …" />

      <View style={styles.list}>
        {error ? <Text style={styles.info}>{error}</Text> : null}
        {!rows && !error ? <ActivityIndicator color={Colors.text} style={{ marginVertical: Spacing.xl }} /> : null}
        {rows && others.length === 0 && !meRow ? <Text style={styles.info}>Noch niemand in der Rangliste.</Text> : null}

        {visible.map((r) => (
          <RankRow
            key={`${r.pos}-${r.first_name}-${r.is_me}`}
            me={r.is_me}
            entry={{ rank: r.pos, name: r.is_me ? `Du (${r.first_name})` : r.first_name, className: r.class_name, xp: r.total_xp }}
          />
        ))}

        {/* Eigene Zeile unten, wenn man nicht in den Top 5 ist (oder nicht teilnimmt) */}
        {rows && !myTopRank && profile ? (
          <>
            <Text style={styles.dots}>...</Text>
            <RankRow
              me
              entry={{
                rank: meRow?.pos ?? null,
                name: `Du (${profile.first_name})`,
                className: profile.class_name,
                xp: profile.total_xp,
              }}
            />
            {!profile.in_ranking ? <Text style={styles.info}>Du nimmst nicht teil (Menü → Datenschutz).</Text> : null}
          </>
        ) : null}
        <Pressable style={styles.callout} onPress={() => router.push('/(tabs)/quests')} accessibilityRole="button">
          <Icon name="sparkles" size={16} />
          <Text style={styles.calloutText}>Erledige Quests, um XP zu sammeln!</Text>
          <Icon name="chevronRight14" size={14} />
        </Pressable>
      </View>
    </Screen>
  );
}

function RankRow({ entry, me }: { entry: RankEntry; me?: boolean }) {
  const styles = useStyles();
  const Colors = useColors();
  return (
    <View style={[styles.row, me && styles.rowMe]}>
      <View style={styles.left}>
        <Text style={styles.rank}>{entry.rank ?? '–'}</Text>
        <Avatar
          name={entry.name.replace('Du (', '')}
          size={36}
          borderWidth={me ? 1.5 : 1}
          style={me ? { borderColor: Colors.text } : { backgroundColor: Colors.avatarBackground }}
          textStyle={{ fontSize: 14 }}
        />
        <View style={{ gap: 2 }}>
          <View style={styles.nameRow}>
            <Text style={[styles.name, me && { fontFamily: Fonts.extrabold }]}>{entry.name}</Text>
            {entry.rank === 1 ? <Icon name="award" size={14} /> : null}
          </View>
          <Text style={[styles.className, me && { fontFamily: Fonts.medium, color: Colors.text }]}>{entry.className}</Text>
        </View>
      </View>
      <View style={styles.score}>
        <Text style={styles.xp}>{entry.xp}</Text>
        <Text style={[styles.xpUnit, me && { color: Colors.text }]}>XP</Text>
      </View>
    </View>
  );
}

const useStyles = createStyles((Colors) => ({
  list: { gap: Spacing.md, paddingTop: Spacing.md },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.card,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: 14,
  },
  rowMe: { backgroundColor: Colors.progressFill, borderColor: Colors.text, borderWidth: 1.5 },
  left: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  rank: { width: 20, textAlign: 'center', fontFamily: Fonts.extrabold, fontSize: 16, color: Colors.text },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  name: { fontFamily: Fonts.bold, fontSize: 15, color: Colors.text },
  className: { fontFamily: Fonts.regular, fontSize: 12, color: Colors.textSecondary },
  score: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  xp: { fontFamily: Fonts.extrabold, fontSize: 15, color: Colors.text },
  xpUnit: { fontFamily: Fonts.semibold, fontSize: 11, color: Colors.textSecondary },
  dots: { textAlign: 'center', fontFamily: Fonts.semibold, fontSize: 14, color: Colors.textSecondary },
  info: { textAlign: 'center', fontFamily: Fonts.regular, fontSize: 13, color: Colors.textSecondary },
  callout: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: Spacing.md,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: Colors.border,
    backgroundColor: Colors.card,
  },
  calloutText: { flex: 1, fontFamily: Fonts.semibold, fontSize: 13, color: Colors.text },
}));

/**
 * Datenschutz (Figma: bzz-settings-datenschutz, Node 41:209).
 * "In der Rangliste mitmachen" ist freiwillig – Entscheid nach dem Usability-Test
 * (öffentliche Rangliste erzeugte zu viel Konkurrenzdruck). Dieser Schalter wird in Supabase gespeichert.
 * TODO späterer Sprint: "Profil öffentlich" und "Aktivitätsstatus" speichern, Daten exportieren, Konto löschen.
 */
import { useState } from 'react';
import { Text } from 'react-native';

import { ToggleRow } from '@/components/toggle-row';
import { BackButton, Header, ListRow, Screen, SectionLabel } from '@/components/ui';
import { createStyles } from '@/components/theme';
import { Fonts } from '@/constants/theme';
import { useAppData } from '@/data/app-data';
import { errorMessage } from '@/lib/supabase';

export default function DatenschutzScreen() {
  const styles = useStyles();
  const { profile, setInRanking } = useAppData();
  const [publicProfile, setPublicProfile] = useState(true);
  const [activity, setActivity] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function toggleRanking(value: boolean) {
    setError(null);
    try {
      await setInRanking(value);
    } catch (e) {
      setError(errorMessage(e));
    }
  }

  return (
    <Screen header={<Header title="Datenschutz" left={<BackButton />} />}>
      <SectionLabel>Sichtbarkeit</SectionLabel>
      <ToggleRow
        title="Profil öffentlich"
        subtitle="Andere Spieler können dein Profil sehen"
        value={publicProfile}
        onChange={setPublicProfile}
      />
      <ToggleRow
        title="In der Rangliste mitmachen"
        subtitle="Dein Name erscheint in der Rangliste"
        value={profile?.in_ranking ?? true}
        onChange={toggleRanking}
      />
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <ToggleRow title="Aktivitätsstatus" subtitle="Zeige an, wenn du online bist" value={activity} onChange={setActivity} />

      <SectionLabel>Daten</SectionLabel>
      <ListRow title="Daten exportieren" subtitle="Kopie deiner App-Daten anfordern" showChevron />
      <ListRow title="Konto löschen" subtitle="Löscht unwiderruflich all deine Fortschritte" danger showChevron />
    </Screen>
  );
}

const useStyles = createStyles((Colors) => ({
  error: { fontFamily: Fonts.semibold, fontSize: 13, color: Colors.danger },
}));

/**
 * Karte mit Titel, Untertitel und Schalter rechts (Figma: Einstellungen / Datenschutz).
 */
import { Switch, Text, View } from 'react-native';

import { useUi } from '@/components/ui';
import { createStyles, useColors } from '@/components/theme';
import { Fonts } from '@/constants/theme';

export function ToggleRow({
  title,
  subtitle,
  value,
  onChange,
}: {
  title: string;
  subtitle: string;
  value: boolean;
  onChange: (value: boolean) => void;
}) {
  const styles = useStyles();
  const ui = useUi();
  const Colors = useColors();
  return (
    <View style={[ui.card, ui.row]}>
      <View style={{ flex: 1, gap: 2 }}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.subtitle}>{subtitle}</Text>
      </View>
      <Switch
        value={value}
        onValueChange={onChange}
        trackColor={{ true: Colors.success, false: Colors.border }}
        thumbColor={Colors.card}
        accessibilityLabel={title}
      />
    </View>
  );
}

const useStyles = createStyles((Colors) => ({
  title: { fontFamily: Fonts.bold, fontSize: 15, color: Colors.text },
  subtitle: { fontFamily: Fonts.regular, fontSize: 12, color: Colors.textSecondary },
}));

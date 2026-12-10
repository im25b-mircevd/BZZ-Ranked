/**
 * Pop-up-Rahmen wie beim Hausaufgaben-Detail: dunkler Hintergrund (antippen schliesst),
 * weisse Karte mit Schliessen-Knopf oben rechts. Für Pop-ups als Route mit presentation: 'transparentModal'.
 */
import type { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { Icon } from '@/components/icon';
import { createStyles } from '@/components/theme';
import { Radius, Spacing } from '@/constants/theme';

export function Sheet({ onClose, top, children }: { onClose: () => void; top?: ReactNode; children: ReactNode }) {
  const styles = useStyles();
  return (
    <View style={styles.overlay}>
      <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel="Schliessen" />
      <View style={styles.sheet}>
        <ScrollView contentContainerStyle={styles.content} bounces={false} keyboardShouldPersistTaps="handled">
          <View style={styles.topRow}>
            <View style={{ flex: 1 }}>{top}</View>
            <Pressable onPress={onClose} style={styles.close} accessibilityRole="button" accessibilityLabel="Schliessen">
              <Icon name="x" size={16} />
            </Pressable>
          </View>
          {children}
        </ScrollView>
      </View>
    </View>
  );
}

const useStyles = createStyles((c) => ({
  overlay: { flex: 1, backgroundColor: c.overlay, justifyContent: 'center', padding: Spacing.xl },
  sheet: {
    maxHeight: '90%',
    width: '100%',
    maxWidth: 420,
    alignSelf: 'center',
    backgroundColor: c.card,
    borderRadius: Radius.xxl,
    borderWidth: 1,
    borderColor: c.border,
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowRadius: 32,
    shadowOffset: { width: 0, height: 12 },
    elevation: 8,
    overflow: 'hidden',
  },
  content: { padding: Spacing.xl, gap: Spacing.lg },
  topRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  close: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: c.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
}));

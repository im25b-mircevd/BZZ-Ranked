/**
 * Fachsymbol: Figma-Kachel für Deutsch/Mathematik, sonst eine Kachel mit Buch-Symbol.
 */
import { Image } from 'expo-image';
import { View } from 'react-native';

import { Icon, IconSources } from '@/components/icon';
import { createStyles } from '@/components/theme';
import { Radius } from '@/constants/theme';
import { subjectIcon } from '@/data/mock';

export function SubjectIcon({ subject, size = 40 }: { subject: string; size?: 40 | 32 }) {
  const styles = useStyles();
  const icons = subjectIcon(subject);
  if (icons) {
    return <Image source={IconSources[size === 40 ? icons.list : icons.small]} style={{ width: size, height: size }} />;
  }
  return (
    <View style={[styles.box, { width: size, height: size }]}>
      <Icon name="book" size={size === 40 ? 19 : 16} />
    </View>
  );
}

const useStyles = createStyles((c) => ({
  box: {
    borderRadius: Radius.sm,
    borderWidth: 1,
    borderColor: c.border,
    backgroundColor: c.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
}));

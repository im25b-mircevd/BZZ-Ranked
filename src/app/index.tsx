/**
 * Einstiegspunkt: angemeldet → Home, sonst → Login.
 */
import { Redirect } from 'expo-router';
import { ActivityIndicator, View } from 'react-native';

import { useColors } from '@/components/theme';

import { useAppData } from '@/data/app-data';

export default function Index() {
  const Colors = useColors();
  const { session, authLoading } = useAppData();

  if (authLoading) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: Colors.background }}>
        <ActivityIndicator color={Colors.text} />
      </View>
    );
  }
  return <Redirect href={session ? '/(tabs)' : '/login'} />;
}

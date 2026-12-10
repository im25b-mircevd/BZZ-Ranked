/**
 * Die 6 Haupt-Tabs: Home · Rangliste · BZZ-Pass · Quests · Shop · Menü.
 * Die Leiste selbst ist eine eigene Komponente im Figma-Design (src/components/tab-bar.tsx).
 * Nur für angemeldete Personen – sonst Weiterleitung zum Login.
 */
import { Redirect } from 'expo-router';
import { Tabs } from 'expo-router/js-tabs';

import { BzzTabBar } from '@/components/tab-bar';
import { useAppData } from '@/data/app-data';

export default function TabLayout() {
  const { session, authLoading, profile } = useAppData();

  if (!authLoading && !session) return <Redirect href="/login" />;
  // Erster Start: zuerst das Profil anlegen (Trello Done "Profil erstellen")
  if (profile && profile.role === 'student' && !profile.profile_completed) return <Redirect href={{ pathname: '/profil', params: { first: '1' } }} />;

  return (
    <Tabs screenOptions={{ headerShown: false }} tabBar={(props) => <BzzTabBar {...props} />}>
      <Tabs.Screen name="index" />
      <Tabs.Screen name="rangliste" />
      <Tabs.Screen name="pass" />
      <Tabs.Screen name="quests" />
      <Tabs.Screen name="shop" />
      <Tabs.Screen name="menu" />
    </Tabs>
  );
}

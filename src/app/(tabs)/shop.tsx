/**
 * Shop (Figma: BZZ – Shop, Node 128:670).
 * Belohnungen kosten Punkte (BZZ-Münzen, Bild: assets/images/bzz-coin.webp); XP bleiben beim Kaufen erhalten.
 * Nach dem Kauf eine klare Bestätigung (Erkenntnis aus dem Usability-Test: in V1 war das unklar).
 *
 * Der Kauf läuft über die Server-Funktion buy_reward (Punkte nicht manipulierbar).
 * TODO späterer Sprint: Kauf-Pop-ups aus Figma ("Kauf-Popup", "Kauf erfolgreich") vollständig nachbauen.
 */
import { Image } from 'expo-image';
import { useState } from 'react';
import { ActivityIndicator, Modal, Pressable, Text, View } from 'react-native';

import { Icon } from '@/components/icon';
import { BackButton, Coin, LoadingState, PrimaryButton, Screen } from '@/components/ui';
import { createStyles, useColors } from '@/components/theme';
import { Fonts, Radius, Spacing } from '@/constants/theme';
import { useAppData, type ShopItemRow } from '@/data/app-data';
import { shopImages, XP_PER_LEVEL } from '@/data/mock';
import { errorMessage } from '@/lib/supabase';

export default function ShopScreen() {
  const styles = useStyles();
  const Colors = useColors();
  const { profile, shopItems, owned: ownedIds, buyReward, dataError, refresh } = useAppData();
  const [bought, setBought] = useState<ShopItemRow | null>(null);
  const [buying, setBuying] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (!profile) return <LoadingState error={dataError} onRetry={refresh} />;
  const progress = { level: profile.level, levelXp: profile.level_xp, points: profile.points };

  async function handleBuy(item: ShopItemRow) {
    setBuying(item.id);
    setError(null);
    try {
      await buyReward(item.id);
      setBought(item);
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBuying(null);
    }
  }

  return (
    <Screen
      header={
        <View style={styles.header}>
          <BackButton />
          <Text style={styles.title}>Shop</Text>
          <View style={styles.brand}>
            <Text style={styles.brandText}>BZZ</Text>
          </View>
        </View>
      }>
      {/* Spieler-Anzeige: Level, Name, Punkte, XP-Balken */}
      <View style={styles.hud}>
        <View style={styles.hudTop}>
          <View style={styles.player}>
            <View style={styles.levelBadge}>
              <Text style={styles.levelBadgeText}>{progress.level}</Text>
            </View>
            <View style={{ gap: 1 }}>
              <Text style={styles.playerName}>{profile.first_name}</Text>
              <Text style={styles.small}>LEVEL {progress.level}</Text>
            </View>
          </View>
          <View style={styles.wallet}>
            <Coin size={34} />
            <View>
              <Text style={styles.points}>{progress.points}</Text>
              <Text style={[styles.small, { fontFamily: Fonts.semibold }]}>Punkte</Text>
            </View>
          </View>
        </View>
        <View style={{ gap: 4 }}>
          <View style={styles.xpLabels}>
            <Text style={[styles.small, { fontFamily: Fonts.semibold }]}>
              {progress.levelXp} / {XP_PER_LEVEL} XP
            </Text>
            <Text style={[styles.small, { fontFamily: Fonts.bold }]}>LVL {progress.level + 1}</Text>
          </View>
          <View style={styles.track}>
            <View style={[styles.fill, { width: `${(progress.levelXp / XP_PER_LEVEL) * 100}%` }]} />
          </View>
        </View>
      </View>

      {/* Einleitung */}
      <View style={styles.message}>
        <View style={styles.emblem}>
          <Icon name="sparkles24" size={24} />
        </View>
        <View style={{ flex: 1, gap: 3 }}>
          <Text style={styles.messageTitle}>Deine Quests. Dein Look.</Text>
          <Text style={styles.messageText}>XP fürs Level, Punkte für den Shop.</Text>
        </View>
      </View>

      <View style={styles.collectionHeading}>
        <Text style={styles.collectionTitle}>Mach es zu deinem.</Text>
        <Text style={styles.collectionCount}>{shopItems.length} Belohnungen</Text>
      </View>

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <View style={styles.grid}>
        {shopItems.map((item) => {
          const owned = ownedIds.includes(item.id);
          const affordable = progress.points >= item.price;
          const enabled = affordable && !owned && !buying;
          return (
            <View key={item.id} style={styles.card}>
              <Image source={shopImages[item.id]} style={styles.illustration} contentFit="cover" />
              <Text style={styles.itemName} numberOfLines={2}>
                {item.name}
              </Text>
              <View style={styles.price}>
                <Coin size={18} />
                <Text style={styles.priceText}>{item.price} Punkte</Text>
              </View>
              <Pressable
                onPress={() => handleBuy(item)}
                disabled={!enabled}
                accessibilityRole="button"
                style={({ pressed }) => [styles.buy, !enabled && styles.buyDisabled, pressed && { opacity: 0.8 }]}>
                {buying === item.id ? (
                  <ActivityIndicator color={Colors.onPrimary} />
                ) : (
                  <>
                    {!affordable && !owned ? <Icon name="lock" size={13} /> : null}
                    <Text style={[styles.buyText, !enabled && { color: Colors.textSecondary }]}>{owned ? 'Gekauft' : 'Kaufen'}</Text>
                  </>
                )}
              </Pressable>
              <Text style={styles.hint}>{owned ? 'Im Besitz' : affordable ? 'Für dein Profil' : `Benötigt ${item.price} Punkte`}</Text>
            </View>
          );
        })}
      </View>
      <Text style={styles.reassurance}>Punkte werden eingelöst. Deine XP bleiben erhalten.</Text>

      {/* Kauf-Bestätigung */}
      <Modal visible={!!bought} transparent animationType="fade" onRequestClose={() => setBought(null)}>
        <View style={styles.overlay}>
          <View style={styles.dialog}>
            {bought ? <Image source={shopImages[bought.id]} style={styles.dialogImage} contentFit="cover" /> : null}
            <Text style={styles.dialogTitle}>Kauf erfolgreich!</Text>
            <Text style={styles.dialogText}>
              {bought?.name} gehört jetzt dir. Du hast noch {progress.points} Punkte.
            </Text>
            <PrimaryButton label="Super!" onPress={() => setBought(null)} />
          </View>
        </View>
      </Modal>
    </Screen>
  );
}

const useStyles = createStyles((Colors) => ({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.sm,
    minHeight: 56,
    gap: 4,
  },
  title: { flex: 1, fontFamily: Fonts.nunitoExtraBold, fontSize: 20, color: Colors.text },
  brand: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: Radius.sm,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.background,
  },
  brandText: { fontFamily: Fonts.black, fontSize: 13, color: Colors.text },
  hud: {
    backgroundColor: Colors.card,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: 14,
    paddingVertical: 10,
    gap: 7,
  },
  hudTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  player: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  levelBadge: {
    width: 34,
    height: 34,
    borderRadius: 11,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  levelBadgeText: { fontFamily: Fonts.black, fontSize: 16, color: Colors.text },
  playerName: { fontFamily: Fonts.extrabold, fontSize: 13, color: Colors.text },
  small: { fontFamily: Fonts.regular, fontSize: 10, color: Colors.textSecondary },
  wallet: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  points: { fontFamily: Fonts.black, fontSize: 23, lineHeight: 23, color: Colors.text },
  xpLabels: { flexDirection: 'row', justifyContent: 'space-between' },
  track: {
    height: 6,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.background,
    overflow: 'hidden',
  },
  fill: { height: '100%', borderRadius: 4, backgroundColor: Colors.progressFill },
  message: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: Spacing.md,
    backgroundColor: Colors.card,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  emblem: {
    width: 38,
    height: 38,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  messageTitle: { fontFamily: Fonts.nunitoBlack, fontSize: 17, color: Colors.text },
  messageText: { fontFamily: Fonts.regular, fontSize: 11, lineHeight: 15, color: Colors.textSecondary },
  collectionHeading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', height: 32 },
  collectionTitle: { fontFamily: Fonts.nunitoBlack, fontSize: 19, color: Colors.text },
  collectionCount: { fontFamily: Fonts.semibold, fontSize: 11, color: Colors.textSecondary },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.md },
  card: {
    flexBasis: '47%',
    flexGrow: 1,
    height: 200,
    padding: 10,
    gap: 4,
    backgroundColor: Colors.card,
    borderRadius: Radius.xxl,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  illustration: { height: 68, width: '100%', borderRadius: Radius.lg },
  itemName: { height: 32, fontFamily: Fonts.nunitoBlack, fontSize: 15, lineHeight: 16, color: Colors.text, marginTop: 2 },
  price: { flexDirection: 'row', alignItems: 'center', gap: 5, height: 16 },
  priceText: { fontFamily: Fonts.bold, fontSize: 12, color: Colors.text },
  buy: {
    height: 34,
    flexDirection: 'row',
    gap: 5,
    borderRadius: Radius.lg,
    backgroundColor: Colors.dark,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  buyDisabled: { backgroundColor: Colors.background, borderWidth: 1, borderColor: Colors.border },
  buyText: { fontFamily: Fonts.extrabold, fontSize: 13, color: Colors.onPrimary },
  hint: { fontFamily: Fonts.regular, fontSize: 10, lineHeight: 14, color: Colors.textSecondary, textAlign: 'center' },
  error: { fontFamily: Fonts.semibold, fontSize: 13, color: Colors.danger, textAlign: 'center' },
  reassurance: { fontFamily: Fonts.regular, fontSize: 11, color: Colors.textSecondary, textAlign: 'center' },
  overlay: { flex: 1, backgroundColor: Colors.overlay, justifyContent: 'center', padding: Spacing.xl },
  dialog: {
    backgroundColor: Colors.card,
    borderRadius: Radius.xxl,
    padding: Spacing.xl,
    gap: Spacing.md,
    width: '100%',
    maxWidth: 420,
    alignSelf: 'center',
  },
  dialogImage: { height: 120, width: '100%', borderRadius: Radius.lg },
  dialogTitle: { fontFamily: Fonts.nunitoBlack, fontSize: 20, color: Colors.text, textAlign: 'center' },
  dialogText: { fontFamily: Fonts.regular, fontSize: 14, color: Colors.textSecondary, textAlign: 'center' },
}));

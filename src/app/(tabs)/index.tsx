import { Flame } from 'lucide-react-native';
import { useState } from 'react';
import { View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ChallengeCard, Change, Week } from '@/hobi/challenge-view';
import { useHobi } from '@/hobi/store';
import { Avatar, Brand, c, s, T } from '@/hobi/ui';

export default function Today() {
  const { profile, stats, entry, assignment, challengeError } = useHobi();
  const [size, setSize] = useState({ height: 600, width: 360 });
  const challenge = assignment?.challenge;
  // Measure the tab scene after the safe area and bottom navigation have been deducted.
  const characters = (challenge?.description.length ?? 0) + (challenge?.title.length ?? 0) * 2;
  const space = size.height - Math.max(0, characters - 165) * 0.55 - (challengeError ? 90 : 0);
  const small = space < 630 || size.width < 350;
  const compact = small || space < 745;
  const greeting = <T color={c.muted} size={compact ? 13 : 15} numberOfLines={1} adjustsFontSizeToFit>
    Hola, {profile.name.split(' ')[0]}
  </T>;
  return <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: c.cream }}>
    <View onLayout={({ nativeEvent: { layout } }) => setSize({ height: layout.height, width: layout.width })}
      style={{ flex: 1, paddingHorizontal: small ? 14 : 21, paddingTop: small ? 2 : 10,
        paddingBottom: 5, gap: small ? 4 : compact ? 9 : 14 }}>
    <View style={{ position: 'absolute', top: -90, right: -74, height: 205, width: 185, borderRadius: 110, backgroundColor: c.peach }} />
    <View style={[s.row, { justifyContent: 'space-between' }]}><Brand />{small && greeting}<Avatar /></View>
    <View style={{ gap: 2 }}>
      {!small && greeting}
      <T accessibilityRole="header" serif size={compact ? (small ? 21 : 25) : 36}
        adjustsFontSizeToFit numberOfLines={compact ? 1 : 2}>
        {entry ? 'Hoy ya hiciste algo para ti.' : 'Respira. Hoy toca crear.'}
      </T>
    </View>
    <View style={[s.card, s.row, s.shadow, { padding: small ? 7 : compact ? 11 : 15, gap: small ? 6 : 10 }]}>
      <View style={[s.circle, { backgroundColor: c.peach }, compact && { width: 36, height: 36 }]}>
        <Flame size={compact ? 21 : 25} fill={c.coral} color={c.coral} />
      </View>
      <View style={{ flex: 1, gap: 2 }}>
        <T bold adjustsFontSizeToFit numberOfLines={1} size={compact ? 13 : 15}>{stats.streak ? 'Racha de ' + stats.streak + (stats.streak === 1 ? ' día' : ' días') : 'Tu primera racha'}</T>
        <T adjustsFontSizeToFit numberOfLines={1} color={c.muted} size={12}>{stats.streak ? 'Vas en racha. Sigue así.' : 'Empieza con un reto.'}</T>
      </View>
      <Week compact />
    </View>
    <ChallengeCard density={small ? 'small' : compact ? 'compact' : 'regular'} />
    <Change />
    </View>
  </SafeAreaView>;
}

import { Flame } from 'lucide-react-native';
import { View } from 'react-native';
import { ChallengeCard, Change, Week } from '@/hobi/challenge-view';
import { useHobi } from '@/hobi/store';
import { Avatar, Brand, c, Page, s, T } from '@/hobi/ui';

export default function Today() {
  const { profile, stats, entry } = useHobi();
  return <Page tabs>
    <View style={{ position: 'absolute', top: -90, right: -74, height: 205, width: 185, borderRadius: 110, backgroundColor: c.peach }} />
    <View style={s.between}><Brand /><Avatar /></View>
    <View style={{ gap: 5 }}>
      <T color={c.muted}>Hola, {profile.name.split(' ')[0]}</T>
      <T accessibilityRole="header" serif size={38}>{entry ? 'Hoy ya hiciste\nalgo para ti.' : 'Respira. Hoy\ntoca crear.'}</T>
    </View>
    <View style={[s.card, s.row, s.shadow, { padding: 16, gap: 11, flexWrap: 'wrap' }]}>
      <View style={[s.circle, { backgroundColor: c.peach }]}><Flame size={25} fill={c.coral} color={c.coral} /></View>
      <View style={{ flexGrow: 1, flexBasis: 122, gap: 3 }}>
        <T bold>{stats.streak ? 'Racha de ' + stats.streak + (stats.streak === 1 ? ' día' : ' días') : 'Tu primera racha'}</T>
        <T color={c.muted} size={12}>{stats.streak ? 'Vas en racha. Sigue así.' : 'Empieza con un reto.'}</T>
      </View>
      <Week compact />
    </View>
    <ChallengeCard />
    <Change />
  </Page>;
}

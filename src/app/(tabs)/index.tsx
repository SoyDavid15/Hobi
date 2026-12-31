import { Flame } from 'lucide-react-native';
import { View } from 'react-native';
import { ChallengeCard, Change, Week } from '@/hobi/challenge-view';
import { Habitat } from '@/hobi/milo/habitat';
import { useHobi } from '@/hobi/store';
import { Avatar, Brand, c, Page, s, T } from '@/hobi/ui';

export default function Today() {
  const { stats } = useHobi();
  return <Page tabs>
    <View style={s.between}>
      <Brand />
      <View style={s.row}>
        <View style={[s.row, { gap: 5, backgroundColor: c.peach, borderRadius: 24, paddingHorizontal: 12, paddingVertical: 8 }]}>
          <Flame aria-hidden size={17} fill={c.coral} color="#D84E26" />
          <T bold size={13}>{stats.streak} {stats.streak === 1 ? 'día' : 'días'}</T>
        </View>
        <Avatar />
      </View>
    </View>
    <Habitat />
    <ChallengeCard />
    <Change />
    <View style={[s.card, s.row, s.shadow, { padding: 16, gap: 11, flexWrap: 'wrap' }]}>
      <View style={[s.circle, { backgroundColor: c.peach }]}><Flame size={25} fill={c.coral} color={c.coral} /></View>
      <View style={{ flexGrow: 1, flexBasis: 122, gap: 3 }}>
        <T bold>{stats.streak ? 'Racha de ' + stats.streak + (stats.streak === 1 ? ' día' : ' días') : 'Tu primera racha'}</T>
        <T color={c.muted} size={12}>{stats.streak ? 'Vas en racha. Sigue así.' : 'Empieza con un reto.'}</T>
      </View>
      <Week compact />
    </View>
  </Page>;
}

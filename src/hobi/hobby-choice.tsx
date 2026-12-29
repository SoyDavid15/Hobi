import { Check } from 'lucide-react-native';
import { useState } from 'react';
import { Platform, View } from 'react-native';
import { hobbies, type Hobby } from './daily';
import { PopIn, ScalePressable } from './motion';
import { c, icons, s, T } from './ui';

export function HobbyChoice({ selected, select }: { selected: Hobby[]; select: (next: Hobby[]) => void }) {
  const [lastChoice, setLastChoice] = useState<Hobby>();
  return <>
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 11 }}>
      {hobbies.map((hobby, i) => {
        const Icon = icons[hobby];
        const checked = selected.includes(hobby);
        const toggle = () => {
          setLastChoice(checked ? undefined : hobby);
          select(checked ? selected.filter(h => h !== hobby) : [...selected, hobby]);
        };
        // React Native Web handles Enter, but reserves Space for buttons.
        return <ScalePressable key={hobby} accessibilityRole="checkbox" accessibilityLabel={hobby} aria-checked={checked}
          onPress={toggle} bounceOnSelect={checked && lastChoice === hobby}
          onKeyDown={event => {
            if (Platform.OS !== 'web' || event.nativeEvent.key !== ' ') return;
            event.preventDefault();
            if (!event.nativeEvent.repeat) toggle();
          }}
          style={{ flexGrow: 1, flexBasis: '46%', minWidth: 146, borderRadius: 23 }}
          surfaceStyle={{ flexGrow: 1, padding: 14, gap: 10, borderRadius: 23, borderWidth: 1.5,
            backgroundColor: checked ? c.teal : c.paper, borderColor: checked ? c.teal : c.muted }}>
          <View aria-hidden style={s.between}>
            <View style={[s.center, { width: 38, height: 38, borderRadius: 20, backgroundColor: checked ? c.blue : [c.mist, c.peach, c.sun][i % 3] }]}>
              <Icon size={21} color={checked ? c.paper : c.teal} />
            </View>
            {checked && <PopIn variant="badge" style={[s.center, { backgroundColor: c.coral, width: 23, height: 23, borderRadius: 15 }]}>
              <Check size={16} color={c.ink} strokeWidth={3} />
            </PopIn>}
          </View>
          <T bold color={checked ? c.paper : c.ink}>{hobby}</T>
        </ScalePressable>;
      })}
    </View>
    <View style={[s.tag, { alignSelf: 'center' }]}><T accessibilityLiveRegion="polite" bold size={13} color={c.teal}>
      {selected.length >= 3 ? selected.length + ' elegidos · ¡buen combo!' : selected.length + ' de 3 elegidos'}
    </T></View>
  </>;
}

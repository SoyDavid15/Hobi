import { router } from 'expo-router';
import { Bell, Check } from 'lucide-react-native';
import { useState } from 'react';
import { Platform, View } from 'react-native';

import { schedule } from '@/hobi/alerts';
import { hobbies } from '@/hobi/daily';
import { PopIn, ScalePressable } from '@/hobi/motion';
import { useHobi } from '@/hobi/store';
import { Time } from '@/hobi/time';
import { Action, Back, Brand, Button, c, ErrorMessage, icons, Page, s, T } from '@/hobi/ui';

export default function Interests() {
  const { profile, update } = useHobi();
  const editing = !!profile.interests.length;
  const [selected, select] = useState(profile.interests);
  const [last, setLast] = useState(false);
  const [hour, setHour] = useState(profile.hour);
  const [error, setError] = useState('');

  async function finish(alerts: boolean) {
    try {
      if (alerts) await schedule({ alerts, hour, reminder: profile.reminder });
      if (await update({ interests: selected, hour, alerts })) router.replace('/');
    } catch {
      setError('No pudimos activar los avisos. Revisa los permisos o continúa sin avisos.');
    }
  }

  if (last) return <Page key="schedule" step>
    <View style={s.between}>
      <Action label="Volver" onPress={() => setLast(false)} /><T bold>Paso 3 de 3</T>
    </View>
    <View style={{ flexGrow: 1, justifyContent: 'center', gap: 22 }}>
      <PopIn aria-hidden variant="badge" delay={80} style={[s.center, { width: 78, height: 78, borderRadius: 40, backgroundColor: c.sun }]}>
        <Bell color={c.teal} size={36} />
      </PopIn>
      <T accessibilityRole="header" serif size={38}>¿A qué hora te viene bien?</T>
      <T color={c.muted}>Elige un momento para tu reto diario. Puedes ajustar los avisos desde tu perfil.</T>
      <View style={[s.card, s.between]}><T bold>Hora de tu reto</T><Time label="Hora de tu reto" value={hour} onChange={setHour} /></View>
      {!!error && <ErrorMessage message={error} />}
    </View>
    {Platform.OS === 'android' && <Button label="Activar avisos" onPress={() => finish(true)} />}
    {Platform.OS === 'android' ? <Action label="Seguir sin avisos" onPress={() => finish(false)} /> :
      <Button label="Ver mi reto" onPress={() => finish(false)} />}
  </Page>;

  return <Page key="interests" step={!editing}>
    <View style={s.between}>
      {editing ? <Back /> : <Brand />}<T bold color={c.blue} size={13}>{editing ? 'Tus pasatiempos' : 'Paso 2 de 3'}</T>
    </View>
    {!editing && <View style={{ backgroundColor: c.mist, borderRadius: 8 }}>
      <View style={{ width: '66.67%', height: 7, backgroundColor: c.teal, borderRadius: 8 }} />
    </View>}
    <View style={{ gap: 10 }}>
      <T accessibilityRole="header" serif size={35}>¿Con qué te gusta desconectar?</T>
      <T color={c.muted}>Elige al menos 3 pasatiempos. {editing ? 'Los cambios se aplicarán al próximo reto.' : 'Te propondremos retos a tu medida.'}</T>
    </View>
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 11 }}>
      {hobbies.map((hobby, i) => {
        const Icon = icons[hobby];
        const checked = selected.includes(hobby);
        const toggle = () => select(checked ? selected.filter(h => h !== hobby) : [...selected, hobby]);
        // React Native Web handles Enter, but reserves Space for buttons.
        return <ScalePressable key={hobby} accessibilityRole="checkbox" accessibilityLabel={hobby} aria-checked={checked}
          onPress={toggle}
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
    <Button label={editing ? 'Guardar cambios' : 'Continuar'} disabled={selected.length < 3} onPress={async () => {
      if (!editing) setLast(true);
      else if (await update({ interests: selected })) router.replace('/perfil');
    }} />
  </Page>;
}

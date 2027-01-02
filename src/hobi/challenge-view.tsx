import { router } from 'expo-router';
import { Check, Clock3, MapPin, RefreshCw, Signal } from 'lucide-react-native';
import { useRef, useState, type ComponentRef } from 'react';
import { ActivityIndicator, Pressable, View } from 'react-native';

import { ChallengeCompanion } from './milo/habitat';
import { PopIn } from './motion';
import { useHobi } from './store';
import { Action, Button, c, icons, s, T } from './ui';

const dateFormat = new Intl.DateTimeFormat('es', { weekday: 'long', day: 'numeric', month: 'long' });

export function formatDay(day: string) {
  return dateFormat.format(new Date(day + 'T12:00:00'));
}

export function Week({ compact = false }: { compact?: boolean }) {
  const { stats, day: currentDay } = useHobi();
  return <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: compact ? 5 : 3,
    width: compact ? 96 : '100%', justifyContent: compact ? 'flex-start' : 'space-between' }}>
    {stats.days.map(({ done, today, day }, i) => {
      const state = done ? 'completado' : day < currentDay ? 'sin completar' : 'pendiente';
      return <View key={day} accessible accessibilityRole="image"
        accessibilityLabel={`${today ? 'Hoy, ' : ''}${formatDay(day)}, ${state}`}
        style={[s.center, compact ? { minWidth: 20, minHeight: 20 } :
          { flexBasis: '12%', flexGrow: 1, maxWidth: 34, minHeight: 32 },
          { borderRadius: 24,
          backgroundColor: today ? c.coral : done ? c.teal : c.mist },
          today && { borderColor: c.ink, borderWidth: 2 }]}>
        {done ? <Check aria-hidden size={compact ? 13 : 18} color={today ? c.ink : c.paper} strokeWidth={3} /> :
          <T bold size={compact ? 11 : 13} color={today ? c.ink : c.teal}>{'LMXJVSD'[i]}</T>}
      </View>;
    })}
  </View>;
}

export function Change() {
  const { assignment, swap, busy, entry } = useHobi();
  const [confirm, setConfirm] = useState(false);
  const trigger = useRef<ComponentRef<typeof Pressable>>(null);
  if (entry || !assignment || busy) return null;
  if (assignment.swapped) return <T accessibilityLiveRegion="polite" color={c.muted} size={13} style={{ textAlign: 'center' }}>Ya usaste tu cambio de hoy.</T>;
  return <View>
    <Pressable ref={trigger} accessibilityRole="button" aria-expanded={confirm} onPress={() => setConfirm(!confirm)}
      style={[s.row, s.center, { minHeight: 48, gap: 7 }]}>
      <RefreshCw aria-hidden size={15} color={c.blue} /><T size={14} bold color={c.blue}>¿No te vibra? Cambiar reto</T>
    </Pressable>
    {confirm && <PopIn style={[s.card, { gap: 3 }]}>
      <T accessibilityRole="header" aria-level={2} bold>¿Cambiar el reto de hoy?</T>
      <T accessibilityLiveRegion="polite" size={14}>Solo puedes cambiarlo una vez al día.</T>
      <View style={s.between}>
        <Action label="Conservar" onPress={() => { setConfirm(false); trigger.current?.focus(); }} />
        <Action label="Sí, cambiar" onPress={() => { void swap(); setConfirm(false); }} />
      </View>
    </PopIn>}
  </View>;
}

export function ChallengeCard({ detail = false }: { detail?: boolean }) {
  const { assignment, entry, busy } = useHobi();
  if (!assignment || busy) return <ActivityIndicator accessible accessibilityLabel={busy ? 'Cambiando reto' : 'Cargando reto'}
    color={c.blue} style={{ padding: 45 }} />;
  const { challenge } = assignment;
  const Icon = icons[challenge.hobby];
  const heading = <View style={{ gap: detail ? 17 : 14 }}>
    <View style={[s.row, s.tag, { gap: 7, backgroundColor: c.cream }]}>
      <Icon aria-hidden size={15} color={c.teal} />
      <T bold size={11} color={c.teal} style={{ letterSpacing: 1 }}>{challenge.hobby.toUpperCase()}</T>
    </View>
    <View style={{ gap: 7, paddingTop: detail ? 6 : 0 }}>
      {!detail && <T size={11} bold color={c.sun} style={{ letterSpacing: 1.8 }}>{entry ? 'RETO COMPLETADO' : 'RETO DEL DÍA'}</T>}
      <T accessibilityRole="header" aria-level={detail ? 1 : 2} serif size={detail ? 35 : 30} color={c.paper}>{challenge.title}</T>
    </View>
  </View>;
  const tags = <View style={[s.row, { gap: 7, flexWrap: 'wrap' }]}>
    {([[Clock3, challenge.minutes + ' min'], [Signal, 'Fácil'], [MapPin, challenge.place]] as const).map(([Symbol, text]) =>
      <View key={text} style={[s.row, s.center, { maxWidth: '100%', paddingHorizontal: 10, paddingVertical: 8, gap: 5, borderRadius: 30,
        flexGrow: 1, borderWidth: 1, borderColor: detail ? c.line : '#FFFFFF47', backgroundColor: detail ? c.paper : '#FFFFFF1A' }]}>
        <Symbol aria-hidden color={detail ? c.teal : c.paper} size={14} />
        <T bold size={12} color={detail ? c.teal : c.paper}>{text}</T>
      </View>)}
  </View>;
  return <>
    <PopIn key={challenge.id} style={[!detail && s.shadow, { padding: detail ? 22 : 18, borderRadius: 31, backgroundColor: c.teal, overflow: 'hidden', gap: detail ? 17 : 12 }]}>
      {detail && <>
        <View style={{ position: 'absolute', width: 140, height: 140, borderRadius: 70, backgroundColor: c.sun, top: -77, right: -49 }} />
        <View style={{ position: 'absolute', width: 80, height: 80, borderRadius: 40, backgroundColor: c.coral, top: -12, right: -38, opacity: 0.92 }} />
      </>}
      <View style={{ position: 'absolute', width: 265, height: 220, borderRadius: 145, backgroundColor: c.blue, left: -112, bottom: -145 }} />
      {detail ? heading : <ChallengeCompanion>{heading}</ChallengeCompanion>}
      <T color="#E0F0EB" size={15}>{challenge.description}</T>
      {!detail && <>
        {tags}
        <Button label={entry ? 'Ver mi progreso' : 'Empezar reto'} onPress={() => router.navigate(entry ? '/progreso' : '/retos')} />
      </>}
    </PopIn>
    {detail && tags}
  </>;
}

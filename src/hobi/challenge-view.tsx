import { router } from 'expo-router';
import { Check, Clock3, MapPin, RefreshCw, Signal } from 'lucide-react-native';
import { useRef, useState, type ComponentRef } from 'react';
import { Modal, Pressable, ScrollView, View } from 'react-native';
import { LoadingBall } from './feedback';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { PopIn, useMotionReduced } from './motion';
import { useHobi } from './store';
import { Action, Button, c, ErrorMessage, icons, s, T } from './ui';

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
  const { assignment, swap, busy, entry, challengeError, pendingDays } = useHobi();
  const [pending, setPending] = useState<string>();
  const { bottom } = useSafeAreaInsets();
  const reduced = useMotionReduced();
  const trigger = useRef<ComponentRef<typeof Pressable>>(null);
  if (entry || !assignment || busy || pendingDays.includes(assignment.day)) return null;
  if (assignment.swapped) return <T accessibilityLiveRegion="polite" color={c.muted} size={13} style={{ textAlign: 'center' }}>Ya usaste tu cambio de hoy.</T>;
  const key = assignment.day + '/' + assignment.challenge.id;
  const confirm = pending === key;
  const close = () => {
    setPending(undefined);
    trigger.current?.focus();
  };
  return <View>
    {!!challengeError && <View style={[s.card, { backgroundColor: c.peach, gap: 5 }]}>
      <ErrorMessage message={challengeError} />
      <T size={14}>Conservamos tu reto. Puedes volver a intentar el cambio.</T>
    </View>}
    <Pressable ref={trigger} accessibilityRole="button" aria-expanded={confirm} onPress={() => setPending(key)}
      style={[s.row, s.center, { minHeight: 48, gap: 7 }]}>
      <RefreshCw aria-hidden size={15} color={c.blue} /><T size={14} bold color={c.blue}>¿No te vibra? Cambiar reto</T>
    </Pressable>
    <Modal visible={confirm} transparent animationType={reduced ? 'none' : 'slide'}
      onRequestClose={close} statusBarTranslucent navigationBarTranslucent>
      <View style={{ flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(10, 41, 48, 0.48)' }}>
        <Pressable accessibilityRole="button" accessibilityLabel="Cerrar sin cambiar el reto"
          style={{ flex: 1 }} onPress={close} />
        <View accessibilityViewIsModal style={{ height: '45%', width: '100%', maxWidth: 540, alignSelf: 'center',
          backgroundColor: c.cream, borderTopLeftRadius: 32, borderTopRightRadius: 32, overflow: 'hidden' }}>
          <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: 'space-evenly', gap: 12,
            paddingHorizontal: 24, paddingTop: 20, paddingBottom: Math.max(bottom, 14) }}>
            <View style={[s.center, { gap: 10 }]}>
              <View style={[s.circle, { backgroundColor: c.sun }]}>
                <RefreshCw aria-hidden size={23} color={c.teal} />
              </View>
              <T accessibilityRole="header" serif size={27} color={c.teal} style={{ textAlign: 'center' }}>
                ¿Cambiar el reto de hoy?
              </T>
              <T color={c.muted} style={{ textAlign: 'center' }}>
                Solo puedes cambiarlo una vez al día. Si eliges otro, no podrás volver al anterior.
              </T>
            </View>
            <View style={{ gap: 4 }}>
              <Button label="Sí, cambiar reto" arrow={false} onPress={() => { setPending(undefined); void swap(); }} />
              <Action label="Conservar mi reto" onPress={close} />
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  </View>;
}

export function ChallengeCard({ detail = false, density = 'regular' }: {
  detail?: boolean; density?: 'small' | 'compact' | 'regular';
}) {
  const small = density === 'small';
  const compact = density !== 'regular';
  const { assignment, entry, busy, challengeError, retryChallenge, pendingDays } = useHobi();
  if (!assignment && challengeError) return <View style={[s.card, { gap: 16 }]}>
    <T serif size={25}>Tu reto del día</T>
    <ErrorMessage message={challengeError} />
    <Button label="Reintentar" onPress={retryChallenge} arrow={false} />
  </View>;
  if (!assignment || busy) return <View style={[s.card, s.center, !detail && { flex: 1 }, { gap: 14, paddingVertical: 36 }]}>
    <LoadingBall label={busy ? 'Buscando otro reto para ti…' : 'Cargando tu reto de hoy…'} />
  </View>;
  const { challenge } = assignment;
  const pending = pendingDays.includes(assignment.day);
  const Icon = icons[challenge.hobby];
  const tags = <View style={[s.row, { gap: compact ? 4 : 7, flexWrap: detail ? 'wrap' : 'nowrap' }]}>
    {([[Clock3, challenge.minutes + ' min'], [Signal, 'Fácil'], [MapPin, challenge.place]] as const).map(([Symbol, text]) =>
      <View key={text} style={[s.row, s.center, { maxWidth: '100%', paddingHorizontal: detail ? 10 : compact ? 5 : 8,
        paddingVertical: compact ? 5 : 8, gap: compact ? 3 : 5, borderRadius: 30,
        flexShrink: !detail && Symbol === MapPin ? 1 : 0,
        flexGrow: 1, borderWidth: 1, borderColor: detail ? c.line : '#FFFFFF47', backgroundColor: detail ? c.paper : '#FFFFFF1A' }]}>
        <Symbol aria-hidden color={detail ? c.teal : c.paper} size={14} />
        <T bold adjustsFontSizeToFit={!detail} size={compact ? 11 : 12} color={detail ? c.teal : c.paper}>{text}</T>
      </View>)}
  </View>;
  return <>
    <PopIn key={challenge.id} style={[!detail && s.shadow,
      !detail && { flex: 1, minHeight: 0, justifyContent: 'space-between' },
      { padding: small ? 12 : compact ? 16 : 22, borderRadius: compact ? 24 : 31,
        backgroundColor: c.teal, overflow: 'hidden', gap: detail ? 17 : small ? 5 : compact ? 8 : 12 }]}>
      <View style={{ position: 'absolute', width: 140, height: 140, borderRadius: 70, backgroundColor: c.sun, top: -77, right: -49 }} />
      <View style={{ position: 'absolute', width: 80, height: 80, borderRadius: 40, backgroundColor: c.coral, top: -12, right: -38, opacity: 0.92 }} />
      <View style={{ position: 'absolute', width: 265, height: 220, borderRadius: 145, backgroundColor: c.blue, left: -112, bottom: -145 }} />
      <View style={[s.row, s.tag, { gap: 7, backgroundColor: c.cream }]}>
        <Icon aria-hidden size={15} color={c.teal} />
        <T bold size={11} color={c.teal} style={{ letterSpacing: 1 }}>{challenge.hobby.toUpperCase()}</T>
      </View>
      <View style={{ gap: compact ? 3 : 7, paddingTop: compact ? 0 : 6, flexShrink: detail ? 0 : 1 }}>
        {!detail && <T size={11} bold color={c.sun} style={{ letterSpacing: 1.8, flexShrink: 0 }}>{entry ? 'RETO COMPLETADO' : 'RETO DEL DÍA'}</T>}
        <T accessibilityRole="header" aria-level={detail ? 1 : 2} serif size={small ? 23 : compact ? 28 : 35}
          adjustsFontSizeToFit={!detail} color={c.paper}>{challenge.title}</T>
      </View>
      <T color="#E0F0EB" adjustsFontSizeToFit={!detail} size={small ? 13 : compact ? 14 : 15}>{challenge.description}</T>
      {!detail && <>
        {tags}
        <Button label={entry ? 'Ver mi progreso' : pending ? 'Ver envío pendiente' : 'Empezar reto'}
          onPress={() => router.navigate(entry ? '/progreso' : pending ? '/evidencia' : '/retos')} />
      </>}
    </PopIn>
    {detail && tags}
  </>;
}

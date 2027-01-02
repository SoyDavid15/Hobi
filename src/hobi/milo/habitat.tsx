import AsyncStorage from '@react-native-async-storage/async-storage';
import { useIsFocused } from 'expo-router';
import { Check, ChevronDown, ChevronUp } from 'lucide-react-native';
import { useEffect, useRef, useState } from 'react';
import { AppState, Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';

import { localDay } from '../daily';
import { ScalePressable, useMotionReduced } from '../motion';
import { useHobi } from '../store';
import { c, s, T } from '../ui';
import { Andes, Treat } from './art';
import { Bear } from './bear';
import { actions, careFor, challengeStars, companion, initial, levelSize, type Care, type Memory } from './care';

// Keep the original key so the new name preserves existing care and friendship.
const key = 'hobi.milo.v1';
const controls = {
  feed: { label: 'Alimentar', color: '#F57447', need: '¿Me das una fresa?', reply: '¡Ñam! Me encantan las fresas.' },
  play: { label: 'Jugar', color: '#289FCC', need: '¿Jugamos un ratito?', reply: '¡Otra vez! ¡Qué buen salto!' },
  pet: { label: 'Acariciar', color: '#EB5E7C', need: '¿Me das un abrazo?', reply: '¡Qué bien sienta un abrazo!' },
};

// Keep frequent care writes separate from the profile and its photo history.
function useCare() {
  const focused = useIsFocused();
  const [foreground, setForeground] = useState(AppState.currentState !== 'background');
  const visible = focused && foreground;
  const [now, setNow] = useState(Date.now);
  const [memory, setMemory] = useState<Memory>();
  const [retry, setRetry] = useState(0);
  const [error, setError] = useState('');
  const [reaction, setReaction] = useState<{ kind: Care; earned: boolean }>();
  const writing = useRef(false);

  useEffect(() => {
    const sub = AppState.addEventListener('change', state => {
      setForeground(state === 'active');
      if (state === 'active') setNow(Date.now());
    });
    return () => sub.remove();
  }, []);

  useEffect(() => {
    if (!visible) return;
    const timer = setInterval(() => setNow(Date.now()), 60000);
    return () => clearInterval(timer);
  }, [visible]);

  useEffect(() => {
    let cancelled = false;
    AsyncStorage.getItem(key).then(raw => {
      if (cancelled) return;
      const data: Memory = raw ? JSON.parse(raw) : initial;
      if (!data?.visits || !Number.isSafeInteger(data.stars)) throw new Error();
      setMemory(data);
      setError('');
    }).catch(() => {
      if (!cancelled) setError('No se pudo abrir la ficha de Hobi.');
    });
    return () => { cancelled = true; };
  }, [retry]);

  useEffect(() => {
    if (!reaction) return;
    const timer = setTimeout(() => setReaction(undefined), 1750);
    return () => clearTimeout(timer);
  }, [reaction]);

  async function care(action: Care) {
    if (!memory || writing.current || reaction?.kind === action) return;
    writing.current = true;
    const at = Date.now();
    const next = careFor(memory, action, at, localDay(new Date(at)));
    setNow(at);
    setReaction({ kind: action, earned: next.stars > memory.stars });
    setMemory(next);
    setError('');
    try {
      await AsyncStorage.setItem(key, JSON.stringify(next));
    } catch {
      setMemory(memory);
      setReaction(undefined);
      setError('No se guardó el cuidado. Inténtalo otra vez.');
    } finally {
      writing.current = false;
    }
  }
  return { memory, now, reaction, visible, error, reload: () => setRetry(i => i + 1), care };
}

export function Celebration({ completed }: { completed: number }) {
  const { memory, visible } = useCare();
  const reduced = useMotionReduced();
  const level = 1 + Math.floor(((memory?.stars ?? 0) + completed * challengeStars) / levelSize);
  return <Bear active={visible && !reduced} size={110} level={level} reaction="star" />;
}

export function Habitat() {
  const { width } = useWindowDimensions();
  const { profile, entry, assignment, day } = useHobi();
  const { memory, now, reaction, visible, error, reload, care } = useCare();
  const [details, setDetails] = useState(false);
  const reduced = useMotionReduced();
  const pet = companion(memory ?? initial, now, profile.entries.length, !!entry);
  const name = profile.name.split(' ')[0];
  const first = !memory?.stars && !entry;
  const minutes = assignment?.challenge.minutes;
  const message = reaction ? controls[reaction.kind].reply :
    pet.sleepy ? '¡Qué gusto verte! ' + controls[pet.needs].need :
    entry ? '¡Lo hicimos! Mañana, otro reto.' :
    first ? `¡Hola, ${name}! ¿Me das una fresa?` :
    !pet.happy && pet.meters[pet.needs] < 65 ? controls[pet.needs].need :
    minutes ? `¿Creamos juntos? ${minutes} min, +3 estrellas.` : '¡Vamos a crear algo juntos!';
  const locked = (action: Care) => !memory || reaction?.kind === action;
  return <View style={{ borderRadius: 32, backgroundColor: c.paper, borderColor: c.line, borderWidth: 2 }}>
    <View style={{ borderRadius: 30, overflow: 'hidden' }}>
      <View style={{ alignItems: 'center', paddingTop: 12, paddingBottom: 6, backgroundColor: c.mist }}>
        <View aria-hidden pointerEvents="none" style={StyleSheet.absoluteFill}><Andes /></View>
        <View style={[s.row, { maxWidth: '91%', gap: 4, paddingVertical: 10, paddingHorizontal: 15,
          borderRadius: 20, backgroundColor: c.paper, marginBottom: 6 }]}>
          <View style={{ position: 'absolute', width: 16, height: 16, borderRadius: 4, bottom: -6,
            left: '48%', backgroundColor: c.paper, transform: [{ rotate: '45deg' }] }} />
          <T bold size={13} style={{ textAlign: 'center' }} accessibilityLiveRegion="polite">{message}</T>
          {reaction?.earned && <View style={[s.row, { gap: 1 }]}><T size={12} bold>+1</T><Treat kind="star" size={16} /></View>}
        </View>
        <Pressable accessibilityRole="button" accessibilityLabel="Acariciar a Hobi, tu oso de anteojos"
          disabled={locked('pet')} onPress={() => care('pet')}>
          <Bear size={Math.min(194, Math.round(width * 0.5))} level={pet.level} active={visible && !reduced} happy={pet.happy}
            sleepy={pet.sleepy} reaction={reaction?.kind} />
        </Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel={`Hobi, nivel ${pet.level}. Ver amistad`}
          aria-expanded={details} onPress={() => setDetails(!details)}
          style={{ position: 'absolute', bottom: 9, left: 10, paddingHorizontal: 10, paddingVertical: 6,
            backgroundColor: c.paper, borderRadius: 16 }}>
          <View style={[s.row, { gap: 2 }]}><T bold size={14} color={c.teal}>Hobi</T>
            {details ? <ChevronUp size={13} color={c.teal} /> : <ChevronDown size={13} color={c.teal} />}
          </View>
          <View style={[s.row, { gap: 3 }]}><Treat kind="star" size={14} /><T bold size={11}>Nv. {pet.level}</T></View>
        </Pressable>
      </View>
      <View style={{ paddingHorizontal: 10, paddingVertical: 9, flexDirection: 'row', gap: 4 }}>
        {actions.map(action => {
          const { label, color } = controls[action];
          const done = memory?.visits[action]?.day === day;
          const value = pet.meters[action];
          return <ScalePressable key={action} accessibilityRole="button"
            accessibilityLabel={`${label} a Hobi, ${value}%. ${done ? 'Estrella de hoy conseguida' : 'Gana una estrella'}`}
            onPress={() => care(action)} disabled={locked(action)} style={{ flex: 1 }}
            surfaceStyle={[s.center, { gap: 4, paddingVertical: 5, borderRadius: 16 }]}>
            <View aria-hidden>
              <Treat kind={action} size={31} />
              {done && <View style={[s.center, { position: 'absolute', right: -7, bottom: -1,
                backgroundColor: c.teal, borderRadius: 9, width: 16, height: 16, borderWidth: 1.5, borderColor: c.paper }]}>
                <Check size={10} strokeWidth={4} color="white" />
              </View>}
            </View>
            <T size={12} bold style={{ textAlign: 'center' }}>{label}</T>
            <View style={{ backgroundColor: '#F1EADD', width: '72%', height: 6, borderRadius: 5, marginTop: 2 }}>
              <View style={{ width: `${value}%`, height: 6, borderRadius: 5, backgroundColor: color }} />
            </View>
          </ScalePressable>;
        })}
      </View>
      {!!error && <Pressable disabled={!!memory} onPress={reload} style={{ padding: 14 }}>
        <T accessibilityRole="alert" size={14}>{error}{!memory && ' Reintentar'}</T>
      </Pressable>}
      {details && <View style={{ padding: 17, gap: 8, backgroundColor: '#FFF0CC' }}>
        <View style={s.between}>
          <T bold>Tu amistad con Hobi</T>
          <View style={[s.row, { gap: 4 }]}><Treat kind="star" size={18} /><T bold size={13}>{pet.progress}/{levelSize}</T></View>
        </View>
        <T size={14}>Cada día, gana una estrella por cada cuidado distinto y {challengeStars} por completar tu reto. Con {levelSize} estrellas, Hobi sube de nivel y cambia de pañuelo.</T>
        <T size={13} color={c.muted}>Las barras bajan con el tiempo. Puedes volver a llenarlas cuando quieras. Tu amistad siempre se conserva.</T>
      </View>}
    </View>
  </View>;
}

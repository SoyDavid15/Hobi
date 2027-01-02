import AsyncStorage from '@react-native-async-storage/async-storage';
import { useIsFocused } from 'expo-router';
import { Check, ChevronDown, ChevronUp } from 'lucide-react-native';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { AppState, Pressable, useWindowDimensions, View } from 'react-native';

import { localDay } from '../daily';
import { ScalePressable, useMotionReduced } from '../motion';
import { useHobi } from '../store';
import { c, s, T } from '../ui';
import { Treat } from './art';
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

export function ChallengeCompanion({ children }: { children: ReactNode }) {
  const { width, fontScale } = useWindowDimensions();
  // Reserve space for the heading first. At large text sizes the bear can wrap below it.
  const headingWidth = Math.round(150 * fontScale);
  const size = Math.max(100, Math.min(180, width - 80 - headingWidth));
  const [open, setOpen] = useState(false);
  const [details, setDetails] = useState(false);
  const [celebrated, setCelebrated] = useState('');
  const { profile, entry, assignment, day } = useHobi();
  const { memory, now, reaction, visible, error, reload, care } = useCare();
  const reduced = useMotionReduced();
  const pet = companion(memory ?? initial, now, profile.entries.length, !!entry);
  const name = profile.name.split(' ')[0];
  const first = !memory?.stars && !entry;
  const minutes = assignment?.challenge.minutes;
  const celebrate = !!entry && visible && celebrated !== day;

  useEffect(() => {
    if (!celebrate) return;
    const timer = setTimeout(() => setCelebrated(day), 1500);
    return () => clearTimeout(timer);
  }, [celebrate, day]);

  const message = reaction ? controls[reaction.kind].reply :
    pet.sleepy ? '¡Qué gusto verte! ' + controls[pet.needs].need :
    entry ? '¡Lo hicimos! Mañana, otro reto.' :
    first ? `¡Hola, ${name}! ¿Me das una fresa?` :
    !pet.happy && pet.meters[pet.needs] < 65 ? controls[pet.needs].need :
    minutes ? `¿Creamos juntos? ${minutes} min, +3 estrellas.` : '¡Vamos a crear algo juntos!';
  const locked = (action: Care) => !memory || reaction?.kind === action;
  return <>
    <View style={{ flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', justifyContent: 'center' }}>
      <View style={{ flexGrow: 1, flexBasis: headingWidth, maxWidth: '100%' }}>{children}</View>
      <Pressable accessibilityRole="button" aria-expanded={open}
        accessibilityLabel={`Hobi, nivel ${pet.level}. ${open ? 'Ocultar' : 'Ver'} cuidados`}
        accessibilityHint="Mantén pulsado para acariciar a Hobi"
        onPress={() => setOpen(!open)} onLongPress={() => care('pet')}
        style={{ marginRight: -12 }}>
        <Bear size={size} level={pet.level} active={visible && !reduced} happy={pet.happy}
          sleepy={pet.sleepy} reaction={reaction?.kind ?? (celebrate ? 'star' : undefined)} />
      </Pressable>
    </View>
    {open && <View style={{ gap: 6, paddingVertical: 8, borderColor: '#FFFFFF38', borderTopWidth: 1, borderBottomWidth: 1 }}>
      <View style={[s.row, { flexWrap: 'wrap', gap: 6 }]}>
        <T bold size={13} color={c.paper} style={{ flexGrow: 1, flexBasis: 140 }} accessibilityLiveRegion="polite">
          {message}{reaction?.earned ? ' +1 ★' : ''}
        </T>
        <Pressable accessibilityRole="button" aria-expanded={details}
          accessibilityLabel={`Nivel ${pet.level}. ${pet.progress} de ${levelSize} estrellas. ${details ? 'Ocultar' : 'Ver'} amistad`}
          onPress={() => setDetails(!details)} style={[s.row, { minHeight: 44, gap: 4 }]}>
          <Treat kind="star" size={16} />
          <T size={13} bold color={c.paper}>Nv. {pet.level}</T>
          {details ? <ChevronUp size={15} color={c.paper} /> : <ChevronDown size={15} color={c.paper} />}
        </Pressable>
      </View>
      <View style={{ flexDirection: 'row', gap: 4 }}>
        {actions.map(action => {
          const { label, color } = controls[action];
          const done = memory?.visits[action]?.day === day;
          const value = pet.meters[action];
          return <ScalePressable key={action} accessibilityRole="button"
            accessibilityLabel={`${label} a Hobi, ${value}%. ${done ? 'Estrella de hoy conseguida' : 'Gana una estrella'}`}
            onPress={() => care(action)} disabled={locked(action)} style={{ flex: 1 }}
            surfaceStyle={[s.center, { gap: 4, paddingVertical: 5 }]}>
            <View aria-hidden>
              <Treat kind={action} size={28} />
              {done && <View style={[s.center, { position: 'absolute', right: -7, bottom: -1,
                backgroundColor: c.teal, borderRadius: 9, width: 16, height: 16, borderWidth: 1.5, borderColor: c.paper }]}>
                <Check size={10} strokeWidth={4} color="white" />
              </View>}
            </View>
            <T size={12} bold color={c.paper} style={{ textAlign: 'center' }}>{label}</T>
            <View style={{ backgroundColor: '#FFFFFF38', width: '72%', height: 6, borderRadius: 5, marginTop: 2 }}>
              <View style={{ width: `${value}%`, height: 6, borderRadius: 5, backgroundColor: color }} />
            </View>
          </ScalePressable>;
        })}
      </View>
      {details && <View style={{ paddingVertical: 8, gap: 8 }}>
        <View style={s.between}>
          <T bold color={c.paper}>Tu amistad con Hobi</T>
          <View style={[s.row, { gap: 4 }]}><Treat kind="star" size={18} /><T bold size={13} color={c.paper}>{pet.progress}/{levelSize}</T></View>
        </View>
        <T size={14} color={c.paper}>Cada día, gana una estrella por cada cuidado distinto y {challengeStars} por completar tu reto. Con {levelSize} estrellas, Hobi sube de nivel y cambia de pañuelo.</T>
        <T size={13} color={c.mist}>Las barras bajan con el tiempo. Puedes volver a llenarlas cuando quieras. Tu amistad siempre se conserva.</T>
      </View>}
    </View>}
    {!!error && <Pressable disabled={!!memory} onPress={reload} style={{ paddingVertical: 12 }}>
      <T accessibilityRole="alert" size={14} color={c.paper}>{error}{!memory && ' Reintentar'}</T>
    </Pressable>}
  </>;
}

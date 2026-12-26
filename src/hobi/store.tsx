import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useContext, useEffect, useEffectEvent, useState, type ReactNode } from 'react';
import { AppState } from 'react-native';

import { requestChallenge } from './challenges';
import { type Challenge, type Entry, type Hobby, localDay, progress } from './daily';

type Assignment = { day: string; challenge: Challenge; swapped: boolean };
export type Profile = {
  name: string;
  signedIn: boolean;
  interests: Hobby[];
  assignment?: Assignment;
  entries: Entry[];
  hour: string;
  reminder: string;
  alerts: boolean;
  avatar?: string;
};

const initial: Profile = {
  name: '', signedIn: false, interests: [], entries: [],
  hour: '08:00', reminder: '19:00', alerts: false,
};
const key = 'hobi.profile.v1';

function useProfile() {
  const [profile, setProfile] = useState(initial);
  const [ready, setReady] = useState(false);
  const [day, setDay] = useState(localDay);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [retry, setRetry] = useState(0);
  const assignment = profile.assignment?.day === day ? profile.assignment : undefined;
  const entry = profile.entries.find(e => e.day === day);

  useEffect(() => {
    if (ready) return;
    AsyncStorage.getItem(key).then(raw => {
      if (raw) setProfile(JSON.parse(raw));
      setReady(true);
    }).catch(() => setError('No pudimos abrir tu perfil.'));
  }, [ready, retry]);

  useEffect(() => {
    const check = () => setDay(localDay());
    const sub = AppState.addEventListener('change', check);
    const interval = setInterval(check, 15000);
    return () => { sub.remove(); clearInterval(interval); };
  }, []);

  async function save(changes: Partial<Profile>) {
    const next = { ...profile, ...changes };
    await AsyncStorage.setItem(key, JSON.stringify(next));
    setProfile(next);
    setError('');
  }

  async function update(changes: Partial<Profile>) {
    try {
      await save(changes);
      return true;
    } catch {
      setError('No se pudo guardar. Revisa el espacio disponible.');
      return false;
    }
  }

  const receive = useEffectEvent((challenge: Challenge) => {
    void update({ assignment: { day, challenge, swapped: false } });
  });
  useEffect(() => {
    if (assignment || error || !profile.signedIn || profile.interests.length < 3) return;
    let cancelled = false;
    requestChallenge({
      day, interests: profile.interests,
      recent: [...(profile.assignment ? [profile.assignment.challenge.id] : []),
        ...profile.entries.map(e => e.challenge.id)],
    }).then(challenge => {
      if (!cancelled) receive(challenge);
    }).catch(() => {
      if (!cancelled) setError('No pudimos cargar el reto.');
    });
    return () => { cancelled = true; };
  }, [day, profile, assignment, error, retry]);

  async function swap() {
    if (busy || entry || !assignment || assignment.swapped || day !== localDay()) return;
    setBusy(true);
    try {
      const challenge = await requestChallenge({
        day, interests: profile.interests, previousId: assignment.challenge.id,
        recent: profile.entries.map(e => e.challenge.id),
      });
      await update({ assignment: { day, challenge, swapped: true } });
    } catch {
      setError('No pudimos cambiar el reto.');
    } finally { setBusy(false); }
  }

  async function finish(photo: string) {
    if (!photo || !assignment || entry || localDay() !== day) {
      setDay(localDay());
      return false;
    }
    return update({ entries: [{ day, challenge: assignment.challenge, photo }, ...profile.entries] });
  }

  return {
    profile, ready, update, day, assignment, entry, busy, finish,
    swap, stats: progress(profile.entries, day),
    error, dismiss: () => { setError(''); setRetry(i => i + 1); },
  };
}

const HobiContext = createContext<ReturnType<typeof useProfile> | null>(null);

export function HobiProvider({ children }: { children: ReactNode }) {
  const value = useProfile();
  return <HobiContext.Provider value={value}>{children}</HobiContext.Provider>;
}

export function useHobi() {
  const value = useContext(HobiContext);
  if (!value) throw new Error('Missing HobiProvider');
  return value;
}

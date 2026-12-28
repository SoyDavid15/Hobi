import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useContext, useEffect, useEffectEvent, useMemo, useState, type ReactNode } from 'react';
import { AppState, Text, View } from 'react-native';
import { useCloudProfile } from './cloud-profile';
import { cloudConfigured } from './supabase';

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
  const entry = useMemo(() => profile.entries.find(e => e.day === day), [profile.entries, day]);
  const stats = useMemo(() => progress(profile.entries, day), [profile.entries, day]);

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
  const { interests, signedIn, entries, assignment: lastAssignment } = profile;
  useEffect(() => {
    if (assignment || error || !signedIn || interests.length < 3) return;
    let cancelled = false;
    requestChallenge({
      day, interests,
      recent: [...(lastAssignment ? [lastAssignment.challenge.id] : []),
        ...entries.map(e => e.challenge.id)],
    }).then(challenge => {
      if (!cancelled) receive(challenge);
    }).catch(() => {
      if (!cancelled) setError('No pudimos cargar el reto.');
    });
    return () => { cancelled = true; };
  }, [day, interests, signedIn, entries, lastAssignment, assignment, error, retry]);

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
    swap, stats,
    cloud: false as const, error, dismiss: () => { setError(''); setRetry(i => i + 1); },
  };
}

const HobiContext = createContext<ReturnType<typeof useProfile> | ReturnType<typeof useCloudProfile> | null>(null);

function LocalProvider({ children }: { children: ReactNode }) {
  const value = useProfile();
  return <HobiContext.Provider value={value}>{children}</HobiContext.Provider>;
}

function CloudProvider({ children }: { children: ReactNode }) {
  const value = useCloudProfile();
  return <HobiContext.Provider value={value}>{children}</HobiContext.Provider>;
}

export function HobiProvider({ children }: { children: ReactNode }) {
  if (cloudConfigured) return <CloudProvider>{children}</CloudProvider>;
  if (__DEV__) return <LocalProvider>{children}</LocalProvider>;
  return <View style={{ flex: 1, justifyContent: 'center', padding: 24 }}>
    <Text accessibilityRole="alert">Hobi aún no está configurado para esta plataforma.</Text>
  </View>;
}

export function useHobi() {
  const value = useContext(HobiContext);
  if (!value) throw new Error('Missing HobiProvider');
  return value;
}

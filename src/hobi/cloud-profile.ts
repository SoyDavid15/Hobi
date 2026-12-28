import { useEffect, useEffectEvent, useMemo, useRef, useState } from 'react';
import { AppState } from 'react-native';
import type { Session } from '@supabase/supabase-js';
import { File } from 'expo-file-system';
import { Image } from 'expo-image';

import { type Challenge, type Entry, type Hobby, localDay, progress } from './daily';
import { ApiError, hobiApi, supabase } from './supabase';
import type { Profile } from './store';

type CloudEntry = { day: string; challenge: Challenge; photo_path: string };
type CloudProfile = { name: string; interests: Hobby[]; hour: string; reminder: string; alerts: boolean; avatar_path: string | null };
const empty: Profile = { name: '', signedIn: false, interests: [], entries: [], hour: '08:00', reminder: '19:00', alerts: false };
const bucket = 'hobi-photos';

async function signedPhoto(path: string) {
  const { data, error } = await supabase!.storage.from(bucket).createSignedUrl(path, 3600);
  if (error) return '';
  return data.signedUrl;
}

async function upload(uri: string, path: string) {
  const file = new File(uri);
  if (file.size > 5 * 1024 * 1024) throw new Error('Photo too large');
  const { error } = await supabase!.storage.from(bucket).upload(path, await file.arrayBuffer(), {
    contentType: 'image/jpeg', upsert: false,
  });
  if (error) throw error;
  return path;
}

async function history(uid: string): Promise<Entry[]> {
  const rows: CloudEntry[] = [];
  for (let start = 0; ; start += 100) {
    const { data, error } = await supabase!.from('challenge_entries')
      .select('day,challenge,photo_path').eq('user_id', uid).order('day', { ascending: false }).range(start, start + 99);
    if (error) throw error;
    rows.push(...data as CloudEntry[]);
    if (data.length < 100) break;
  }
  const entries: Entry[] = [];
  for (let i = 0; i < rows.length; i += 100) {
    const part = rows.slice(i, i + 100);
    const { data, error } = await supabase!.storage.from(bucket).createSignedUrls(part.map(r => r.photo_path), 3600);
    if (error) throw error;
    entries.push(...part.map((r, j) => ({ day: r.day, challenge: r.challenge, photo: data[j]?.signedUrl ?? '' })));
  }
  return entries;
}

function message(e: unknown) {
  if (e instanceof ApiError) {
    if (e.code === 'unconfigured') return 'El servidor de retos todavía no está configurado.';
    if (e.code === 'unauthorized') return 'Tu sesión no está disponible. Vuelve a iniciar sesión.';
    if (e.code === 'already_swapped') return 'Ya cambiaste el reto de hoy.';
    if (e.code === 'already_completed') return 'Ya completaste el reto de hoy.';
    if (e.code === 'in_progress') return 'El reto se está procesando. Inténtalo de nuevo.';
  }
  return 'No pudimos conectar con Hobi. Revisa tu conexión e inténtalo de nuevo.';
}

export function useCloudProfile() {
  const [session, setSession] = useState<Session | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [profile, setProfile] = useState<Profile>(empty);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [retry, setRetry] = useState(0);
  const [day, setDay] = useState(localDay);
  const [avatarPath, setAvatarPath] = useState<string | null>(null);
  const uid = session?.user.id;
  const identity = useRef<string | undefined>(undefined);
  const operation = useRef(false);
  const entry = useMemo(() => profile.entries.find(e => e.day === day), [profile.entries, day]);
  const assignment = profile.assignment?.day === day ? profile.assignment : undefined;
  const stats = useMemo(() => progress(profile.entries, day), [profile.entries, day]);

  useEffect(() => {
    const client = supabase!;
    const { data: { subscription } } = client.auth.onAuthStateChange((_event, next) => {
      const nextId = next?.user.id;
      if (identity.current !== nextId) {
        identity.current = nextId;
        void Image.clearMemoryCache().catch(() => {});
        setReady(false); setProfile(empty); setAvatarPath(null); setError('');
      }
      setSession(next); setAuthReady(true);
      if (!next) setReady(true);
    });
    let refreshed = Date.now();
    const check = (state: string | null | undefined) => {
      setDay(localDay());
      if (state === 'active') {
        client.auth.startAutoRefresh();
        if (Date.now() - refreshed >= 50 * 60_000) { refreshed = Date.now(); setRetry(i => i + 1); }
      }
      else client.auth.stopAutoRefresh();
    };
    check(AppState.currentState);
    const sub = AppState.addEventListener('change', check);
    const interval = setInterval(() => {
      setDay(localDay());
      if (AppState.currentState === 'active' && Date.now() - refreshed >= 50 * 60_000) { refreshed = Date.now(); setRetry(i => i + 1); }
    }, 15000);
    return () => { subscription.unsubscribe(); sub.remove(); clearInterval(interval); client.auth.stopAutoRefresh(); };
  }, []);

  const load = useEffectEvent(async (id: string, active: () => boolean) => {
    const client = supabase!;
    const result = await client.from('profiles').select('name,interests,hour,reminder,alerts,avatar_path').eq('user_id', id).maybeSingle();
    if (result.error) throw result.error;
    let row = result.data as CloudProfile | null;
    if (!row) {
      const name = String(session?.user.user_metadata?.name || 'Explorador').trim().slice(0, 30) || 'Explorador';
      const created = await client.from('profiles').upsert({ user_id: id, name }, { onConflict: 'user_id', ignoreDuplicates: true });
      if (created.error) throw created.error;
      const next = await client.from('profiles').select('name,interests,hour,reminder,alerts,avatar_path').eq('user_id', id).single();
      if (next.error) throw next.error;
      row = next.data as CloudProfile;
    }
    const [entries, avatar] = await Promise.all([history(id), row.avatar_path ? signedPhoto(row.avatar_path) : Promise.resolve('')]);
    if (!active() || identity.current !== id) return;
    setAvatarPath(row.avatar_path);
    setProfile({ ...empty, signedIn: true, name: row.name, interests: row.interests, hour: row.hour.slice(0, 5),
      reminder: row.reminder.slice(0, 5), alerts: row.alerts, entries, avatar: avatar || undefined });
    setReady(true); setError('');
  });

  useEffect(() => {
    if (!authReady || !uid) return;
    let active = true;
    void load(uid, () => active).catch(e => { if (active && identity.current === uid) setError(message(e)); });
    return () => { active = false; };
  }, [authReady, uid, retry]);

  const receive = useEffectEvent((id: string, requestedDay: string, challenge: Challenge) => {
    if (identity.current === id && day === requestedDay) setProfile(p => ({ ...p, assignment: { day, challenge, swapped: false } }));
  });
  const { signedIn, interests, entries } = profile;
  useEffect(() => {
    if (!uid || !ready || !signedIn || assignment || error || interests.length < 3) return;
    if (entry) {
      receive(uid, day, entry.challenge);
      return;
    }
    let active = true;
    hobiApi<Challenge>('daily', { day, interests, recent: [...new Set(entries.map(e => e.challenge.id))].slice(0, 100) })
      .then(challenge => { if (active) receive(uid, day, challenge); })
      .catch(e => { if (active && identity.current === uid) setError(message(e)); });
    return () => { active = false; };
  }, [uid, ready, signedIn, interests, entry, entries, assignment, error, day]);

  async function authenticate(email: string, password: string, name?: string): Promise<'confirmed' | 'check_email'> {
    const result = name === undefined
      ? await supabase!.auth.signInWithPassword({ email, password })
      : await supabase!.auth.signUp({ email, password, options: { data: { name }, emailRedirectTo: 'hobi://cuenta' } });
    if (result.error) throw new Error(name === undefined ? 'No se pudo iniciar sesión. Verifica correo y contraseña.' : 'No se pudo crear la cuenta. Revisa tus datos e inténtalo más tarde.');
    return result.data.session ? 'confirmed' : 'check_email';
  }

  async function confirmEmail(code: string) {
    if (!/^[a-zA-Z0-9_-]{10,200}$/.test(code)) return false;
    const { error } = await supabase!.auth.exchangeCodeForSession(code);
    return !error;
  }

  async function update(changes: Partial<Profile>) {
    if (!uid || operation.current) return false;
    operation.current = true;
    try {
      if (changes.signedIn === false) {
        const { error } = await supabase!.auth.signOut({ scope: 'local' });
        if (error) throw error;
        return true;
      }
      const next = { ...profile, ...changes };
      let path = avatarPath;
      if (changes.avatar) path = await upload(changes.avatar, `${uid}/avatars/${Date.now()}.jpg`);
      const values: Partial<CloudProfile> = {};
      if (changes.name !== undefined) values.name = next.name;
      if (changes.interests !== undefined) values.interests = next.interests;
      if (changes.hour !== undefined) values.hour = next.hour;
      if (changes.reminder !== undefined) values.reminder = next.reminder;
      if (changes.alerts !== undefined) values.alerts = next.alerts;
      if (changes.avatar !== undefined) values.avatar_path = path;
      const { error } = await supabase!.from('profiles').update(values).eq('user_id', uid);
      if (error) throw error;
      if (identity.current !== uid) return false;
      setAvatarPath(path);
      const avatar = changes.avatar && path ? await signedPhoto(path) : profile.avatar;
      if (identity.current !== uid) return false;
      setProfile(p => ({ ...p, ...changes, avatar })); setError('');
      return true;
    } catch (e) { if (identity.current === uid) setError(message(e)); return false; }
    finally { operation.current = false; }
  }

  async function swap() {
    if (!uid || operation.current || entry || !assignment || assignment.swapped || day !== localDay()) return;
    operation.current = true; setBusy(true);
    try {
      const challenge = await hobiApi<Challenge>('swap', { day, interests, previousId: assignment.challenge.id,
        recent: [...new Set(entries.map(e => e.challenge.id))].slice(0, 100) });
      if (identity.current === uid) setProfile(p => ({ ...p, assignment: { day, challenge, swapped: true } }));
    } catch (e) {
      if (identity.current === uid) {
        if (e instanceof ApiError && (e.code === 'already_swapped' || e.code === 'challenge_mismatch')) {
          try {
            const challenge = await hobiApi<Challenge>('daily', { day, interests, recent: [...new Set(entries.map(e => e.challenge.id))].slice(0, 100) });
            if (identity.current === uid) setProfile(p => ({ ...p, assignment: { day, challenge, swapped: true } }));
          } catch (failure) { if (identity.current === uid) setError(message(failure)); }
        } else setError(message(e));
      }
    }
    finally { operation.current = false; setBusy(false); }
  }

  async function finish(uri: string) {
    if (!uid || operation.current || !assignment || entry || day !== localDay()) return false;
    operation.current = true; setBusy(true);
    try {
      const path = await upload(uri, `${uid}/${day}/${assignment.challenge.id}/${Date.now()}.jpg`);
      const completed = await hobiApi<CloudEntry>('complete', { day, challengeId: assignment.challenge.id, photoPath: path });
      const photo = await signedPhoto(completed.photo_path);
      if (identity.current !== uid) return false;
      setProfile(p => ({ ...p, entries: [{ day: completed.day, challenge: completed.challenge, photo }, ...p.entries.filter(e => e.day !== completed.day)] }));
      setError(''); return true;
    } catch (e) { if (identity.current === uid) setError(message(e)); return false; }
    finally { operation.current = false; setBusy(false); }
  }

  return { profile, ready, update, day, assignment, entry, busy, finish, swap, stats, error,
    cloud: true as const, authenticate, confirmEmail, dismiss: () => { setError(''); setRetry(i => i + 1); } };
}

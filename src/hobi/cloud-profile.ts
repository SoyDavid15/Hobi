import { useEffect, useEffectEvent, useMemo, useRef, useState } from 'react';
import { AppState, Platform } from 'react-native';
import { File } from 'expo-file-system';
import { Image } from 'expo-image';

import { type Challenge, type Entry, currentAssignment, hobbies, localDay, progress, untilMidnight } from './daily';
import { ApiError, challengeAccess, supabase } from './supabase';
import { clearPendingPhotos, usePhotoQueue } from './photo-queue';
import { challengeMessage, requestChallenge, restoreDay } from './challenges';
import { validUsername } from './username';
import { cancelAlerts, schedule } from './alerts';
import type { Profile } from './store';

type CloudEntry = { day: string; challenge: Challenge; photo_path: string };
type Registration = Pick<Profile, 'username' | 'interests' | 'hour' | 'alerts'>;
type CloudProfile = Registration & { share_with_friends: boolean; name: string; reminder: string; avatar_path: string | null };
const empty: Profile = { shareWithFriends: false, name: '', username: '', signedIn: false, interests: [], entries: [], hour: '08:00', reminder: '19:00', alerts: false };

async function upload(uri: string, path: string) {
  const bytes = Platform.OS === 'web' ? await (await fetch(uri)).arrayBuffer() : await new File(uri).arrayBuffer();
  if (!bytes.byteLength || bytes.byteLength > 5 * 1024 * 1024) throw new ApiError('photo_size');
  const { error } = await supabase!.storage.from('hobi-photos').upload(path, bytes, {
    contentType: 'image/jpeg', cacheControl: '0', upsert: false,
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
  return rows.map(r => ({ day: r.day, challenge: r.challenge, photo: r.photo_path }));
}

function message(e: unknown) {
  if (e instanceof ApiError) {
    if (e.code === 'unconfigured') return 'El servidor de retos todavía no está configurado.';
    if (e.code === 'photo_size') return 'La foto supera los 5 MB. Repite la captura.';
    if (e.code === 'unauthorized') return 'Vuelve a iniciar sesión para continuar.';
  }
  return challengeMessage(e);
}

async function getChallenge(uid: string, day: string, profile: Profile, controller: AbortController, previousId?: string, skipped: string[] = []) {
  const timeout = setTimeout(() => controller.abort(), 48000);
  try {
    const { origin, token } = await challengeAccess(uid);
    return await requestChallenge(origin, {
      day, interests: profile.interests, previousId, recent: [...skipped, ...profile.entries.map(e => e.challenge.id)],
    }, controller.signal, token);
  } finally { clearTimeout(timeout); }
}

export function useCloudProfile() {
  const [uid, setUid] = useState<string>();
  const [profile, setProfile] = useState<Profile>(empty);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [retry, setRetry] = useState(0);
  const [challengeError, setChallengeError] = useState('');
  const [reload, setReload] = useState(0);
  const [day, setDay] = useState(localDay);
  const identity = useRef<string | undefined>(undefined);
  const operation = useRef(false);
  const entry = useMemo(() => profile.entries.find(e => e.day === day), [profile.entries, day]);
  const assignment = currentAssignment(day, profile.assignment, entry);
  const stats = useMemo(() => progress(profile.entries, day), [profile.entries, day]);
  const [celebration, setCelebration] = useState('');
  const { enqueue, pendingDays, sending } = usePhotoQueue(ready && profile.signedIn ? uid : undefined, profile.entries, saved => {
    if (!uid || identity.current !== uid) return;
    setProfile(p => ({ ...p, entries: [saved, ...p.entries.filter(e => e.day !== saved.day)]
      .sort((a, b) => b.day.localeCompare(a.day)) }));
    setCelebration(saved.day);
  }, setError);

  useEffect(() => {
    const client = supabase!;
    const { data: { subscription } } = client.auth.onAuthStateChange((_event, next) => {
      const nextId = next?.user.id;
      if (identity.current !== nextId) {
        identity.current = nextId;
        setCelebration('');
        void Image.clearMemoryCache().catch(() => {});
        setReady(false); setProfile(empty); setError(''); setChallengeError('');
        setUid(nextId);
      }
      if (!nextId) {
        setReady(true);
        void cancelAlerts().catch(() => {});
      }
    });
    const check = (state: string | null | undefined) => {
      setDay(localDay());
      if (state === 'active') {
        client.auth.startAutoRefresh();
        setRetry(value => value + 1);
      }
      else client.auth.stopAutoRefresh();
    };
    check(AppState.currentState);
    const sub = AppState.addEventListener('change', check);
    const interval = setInterval(() => setDay(localDay()), 60000);
    return () => { subscription.unsubscribe(); sub.remove(); clearInterval(interval); client.auth.stopAutoRefresh(); };
  }, []);

  useEffect(() => {
    if (!uid) return;
    let active = true;
    const load = async () => {
      const [result, entries] = await Promise.all([
        supabase!.from('profiles').select('username,name,interests,hour,reminder,alerts,avatar_path,share_with_friends').eq('user_id', uid).single(),
        history(uid),
      ]);
      if (result.error) throw result.error;
      const row = result.data as CloudProfile;
      if (!validUsername(row.username) || new Set(row.interests).size < 3) throw new Error();
      if (!active || identity.current !== uid) return;
      setProfile({ signedIn: true, name: row.name, username: row.username, interests: row.interests,
        hour: row.hour.slice(0, 5), reminder: row.reminder.slice(0, 5),
        shareWithFriends: row.share_with_friends, alerts: row.alerts, entries, avatar: row.avatar_path || undefined });
      setReady(true); setError('');
    };
    void load().catch(e => { if (active && identity.current === uid) setError(message(e)); });
    return () => { active = false; };
  }, [uid, reload]);

  useEffect(() => {
    const timer = setTimeout(() => setDay(localDay()), untilMidnight() + 25);
    return () => clearTimeout(timer);
  }, [day]);

  const { signedIn, hour, alerts, reminder } = profile;
  const done = !!entry;
  useEffect(() => {
    if (!uid || !signedIn || !ready) return;
    let active = true;
    void schedule({ alerts, hour, reminder }, done).catch(() => {
      if (active && identity.current === uid) setError('No pudimos programar los avisos. Revisa los permisos de Hobi en los ajustes del teléfono.');
    });
    return () => { active = false; };
  }, [uid, signedIn, ready, alerts, hour, reminder, done, day]);

  const readProfile = useEffectEvent(() => profile);
  useEffect(() => {
    if (!uid || !ready || !signedIn || done) return;
    const controller = new AbortController();
    const snapshot = readProfile();
    const displayed = currentAssignment(day, snapshot.assignment);
    let active = true;
    const stale = () => !active || controller.signal.aborted || identity.current !== uid || day !== localDay();
    async function loadDay(id: string) {
      const { data, error } = await supabase!.rpc('hobi_day_state', { p_day: day }).abortSignal(controller.signal);
      if (error) throw error;
      if (stale()) return;
      const stored = restoreDay(day, data, hobbies);
      if (!stored.assignment && displayed) return;
      const next = stored.assignment ?? {
        day, challenge: await getChallenge(id, day, snapshot, controller, undefined, stored.recent),
        swapped: false, source: 'ai' as const,
      };
      if (stale() || (displayed && operation.current)) return;
      const completed = stored.entry;
      setProfile(p => {
        // A late foreground refresh must not revert an already confirmed change.
        if (p.assignment?.day === day && p.assignment.swapped && !next.swapped) return p;
        const entries = completed ? [completed, ...p.entries.filter(e => e.day !== day)] : p.entries;
        return { ...p, assignment: next, entries };
      });
      setChallengeError('');
    }
    void loadDay(uid).catch(e => {
      if (active && identity.current === uid && day === localDay() && !displayed) {
        setChallengeError(message(e));
      }
    });
    return () => { active = false; controller.abort(); };
  }, [uid, ready, signedIn, day, done, retry]);

  async function authenticate(email: string, password: string, registration?: Registration) {
    if (registration && (!validUsername(registration.username) || new Set(registration.interests).size < 3)) {
      throw new Error('No se pudo crear la cuenta. Revisa tu usuario y tus pasatiempos.');
    }
    const result = registration
      ? await supabase!.auth.signUp({ email, password, options: { data: registration, emailRedirectTo: 'hobi://cuenta' } })
      : await supabase!.auth.signInWithPassword({ email, password });
    if (result.error) throw new Error(registration
      ? 'No se pudo crear la cuenta. Prueba otro nombre de usuario o vuelve a intentarlo más tarde.'
      : 'No se pudo iniciar sesión. Verifica tu correo, la confirmación y la contraseña.');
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
      const values: Partial<CloudProfile> = {};
      if (changes.name !== undefined) values.name = changes.name;
      if (changes.interests !== undefined) values.interests = changes.interests;
      if (changes.hour !== undefined) values.hour = changes.hour;
      if (changes.reminder !== undefined) values.reminder = changes.reminder;
      if (changes.shareWithFriends !== undefined) values.share_with_friends = changes.shareWithFriends;
      if (changes.alerts !== undefined) values.alerts = changes.alerts;
      if (changes.avatar) values.avatar_path = await upload(changes.avatar, uid + '/avatars/' + Date.now() + '.jpg');
      const { error } = await supabase!.from('profiles').update(values).eq('user_id', uid).select('user_id').single();
      if (error) throw error;
      if (identity.current !== uid) return false;
      setProfile(p => ({ ...p, ...changes, avatar: values.avatar_path || p.avatar }));
      setError('');
      return true;
    } catch (e) { if (identity.current === uid) setError(message(e)); return false; }
    finally { operation.current = false; }
  }

  async function deleteAccount(password: string) {
    if (!uid || !password || operation.current) return false;
    operation.current = true;
    try {
      const client = supabase!;
      const { data: { session } } = await client.auth.getSession();
      if (!session || session.user.id !== uid || identity.current !== uid) return false;
      const { data, error } = await client.functions.invoke('delete-hobi-account', {
        headers: { Authorization: 'Bearer ' + session.access_token },
        body: { confirm: 'DELETE', password },
      });
      if (error || data?.result !== 'deleted') return false;
      try { clearPendingPhotos(uid); }
      catch { setError('La cuenta se eliminó, pero no pudimos borrar las fotos pendientes del dispositivo.'); }
      if (identity.current === uid) {
        await client.auth.signOut({ scope: 'local' });
        void cancelAlerts().catch(() => {});
      }
      return true;
    } catch { return false; }
    finally { operation.current = false; }
  }

  async function swap() {
    if (!uid || operation.current || entry || pendingDays.includes(day) || !assignment || assignment.swapped || day !== localDay()) return;
    operation.current = true; setBusy(true); setChallengeError('');
    try {
      const challenge = await getChallenge(uid, day, profile, new AbortController(), assignment.challenge.id);
      if (identity.current === uid && day === localDay()) {
        setProfile(p => ({ ...p, assignment: { day, challenge, swapped: true, source: 'ai' } }));
      }
    } catch (e) { if (identity.current === uid) setChallengeError(message(e)); }
    finally { operation.current = false; setBusy(false); }
  }

  return { profile, ready, update, day, assignment, entry, busy, finish: enqueue, swap, stats, error,
    pendingDays, sending, celebration, setCelebration,
    authenticate, confirmEmail, deleteAccount, challengeError,
    retryChallenge: () => { setChallengeError(''); setRetry(i => i + 1); },
    dismiss: () => { setError(''); if (!ready) setReload(i => i + 1); } };
}

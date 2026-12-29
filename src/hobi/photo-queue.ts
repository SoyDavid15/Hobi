import { Directory, File, Paths } from 'expo-file-system';
import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { AppState, Platform } from 'react-native';
import type { Entry } from './daily';
import { alreadyUploaded, evidenceName, evidencePath, readEvidence, retryDelay, type Evidence } from './evidence';
import { ApiError, challengeAccess, completeChallenge, supabase } from './supabase';

type Pending = Evidence & { uri: string; owner: string };
type Result = { day: string; challenge: Entry['challenge']; photo_path: string };

function folder(uid: string) {
  return new Directory(Paths.document, 'pending-' + uid);
}

async function restore(owner: string) {
  if (Platform.OS === 'web') return [];
  const directory = folder(owner);
  if (!directory.exists) return [];
  return directory.list().flatMap(file => {
    const item = readEvidence(file.name);
    return file instanceof File && item ? [{ ...item, uri: file.uri, owner }] : [];
  });
}

function discard(item: Pending) {
  if (Platform.OS === 'web') {
    URL.revokeObjectURL(item.uri);
    return;
  }
  const file = new File(folder(item.owner), evidenceName(item));
  if (file.exists) file.delete();
}

export function clearPendingPhotos(uid: string) {
  if (Platform.OS !== 'web') {
    const directory = folder(uid);
    if (directory.exists) directory.delete();
  }
}

async function send(item: Pending): Promise<Entry> {
  const { owner, day, challengeId, uri } = item;
  // Validate the active session before reading this account's temporary file.
  await challengeAccess(owner);
  const path = evidencePath(owner, item);
  const bytes = Platform.OS === 'web' ? await (await fetch(uri)).arrayBuffer() : await new File(uri).arrayBuffer();
  if (!bytes.byteLength || bytes.byteLength > 5242880) throw new ApiError('photo_size');
  const { error } = await supabase!.storage.from('hobi-photos').upload(path, bytes, {
    contentType: 'image/jpeg', cacheControl: '0', upsert: false,
  });
  // A lost HTTP response can leave the first upload in Storage. Never overwrite it.
  if (error && !alreadyUploaded(error)) throw error;
  const saved = await completeChallenge<Result>(owner, { day, challengeId, photoPath: path });
  if (saved.day !== day || saved.challenge?.id !== challengeId || !saved.photo_path) throw new ApiError('challenge_mismatch');
  return { day, photo: saved.photo_path, challenge: saved.challenge };
}

export function usePhotoQueue(uid: string | undefined, entries: Entry[], saved: (entry: Entry) => void, failed: (message: string) => void) {
  const [pending, setPending] = useState<Pending[]>([]);
  const [waiting, setWaiting] = useState<Pending>();
  const [retry, setRetry] = useState(0);
  const writing = useRef(false);
  const onSaved = useEffectEvent(saved);
  const onFailed = useEffectEvent(failed);
  const attempts = useRef(0);
  const active = pending.filter(item => item.owner === uid);
  const resetWebQueue = useEffectEvent(() => {
    if (Platform.OS === 'web') pending.forEach(discard);
  });

  useEffect(() => {
    attempts.current = 0;
    let active = true;
    void (uid ? restore(uid) : Promise.resolve([])).then(list => {
      if (active) setPending(list);
    }).catch(() => {
      if (active) onFailed('No pudimos recuperar las fotos pendientes de este dispositivo.');
    });
    const sub = AppState.addEventListener('change', state => {
      if (state === 'active') { setWaiting(undefined); setRetry(i => i + 1); }
    });
    return () => { active = false; sub.remove(); resetWebQueue(); };
  }, [uid]);

  const item = active[0];
  const running = useRef<{ item: Pending; result: Promise<Entry> } | undefined>(undefined);
  const completed = !!item && entries.some(entry => entry.day === item.day);
  useEffect(() => {
    if (!item) return;
    let timer: ReturnType<typeof setTimeout>;
    let cancelled = false;
    async function submit() {
      let final = completed;
      try {
        if (completed) return;
        // Reuse an in-flight request on foreground changes and effect remounts.
        if (running.current?.item !== item) running.current = { item, result: send(item) };
        const result = await running.current.result;
        if (cancelled) return;
        final = true;
        onSaved(result);
      } catch (e) {
        if (cancelled) return;
        if (e instanceof ApiError && ['invalid_day', 'challenge_mismatch', 'photo_size', 'invalid_request'].includes(e.code)) {
          final = true;
          onFailed(e.code === 'photo_size' ? 'La foto supera los 5 MB. Elige otra imagen.' :
            'No pudimos guardar la foto del ' + item.day + '. Revisa la fecha y el reto asignado.');
        } else {
          setWaiting(item);
          timer = setTimeout(() => {
            setWaiting(undefined);
            setRetry(i => i + 1);
          }, retryDelay(attempts.current++));
        }
      } finally {
        if (running.current?.item === item) running.current = undefined;
        if (!cancelled && final) {
          attempts.current = 0;
          try { discard(item); } catch { onFailed('No pudimos borrar la copia temporal.'); }
          setPending(list => list.filter(p => p !== item));
        }
      }
    }
    void Promise.resolve().then(() => { if (!cancelled) return submit(); });
    return () => { cancelled = true; clearTimeout(timer); };
  }, [item, retry, completed]);

  async function enqueue(uri: string, evidence: Evidence) {
    if (!uid || writing.current || active.some(p => p.day === evidence.day)) return false;
    writing.current = true;
    try {
      let copy: string;
      if (Platform.OS === 'web') {
        copy = URL.createObjectURL(await (await fetch(uri)).blob());
      } else {
        const directory = folder(uid);
        directory.create({ idempotent: true });
        const file = new File(directory, evidenceName(evidence));
        const staging = new File(directory, file.name + '.part');
        await new File(uri).copy(staging);
        await staging.move(file);
        copy = file.uri;
      }
      setPending(list => [...list, { ...evidence, owner: uid, uri: copy }]);
      return true;
    } finally { writing.current = false; }
  }

  return { enqueue, pendingDays: active.map(p => p.day), sending: item === waiting ? undefined : item?.day };
}

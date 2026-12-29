export type Evidence = {
  day: string;
  challengeId: string;
  time: number;
  offset: number;
};

// Persist only the identity of the attempt alongside its bytes, never a token.
export function evidenceName(item: Evidence) {
  return [item.day, item.challengeId, item.time, item.offset, 'jpg'].join('.');
}

export function readEvidence(name: string): Evidence | undefined {
  const parts = /^(\d{4}-\d{2}-\d{2})\.([a-zA-Z0-9_-]{1,64})\.(\d{13})\.(-?\d{1,3})\.jpg$/.exec(name);
  if (!parts) return;
  const [, day, challengeId, time, offset] = parts;
  if (+offset < -720 || +offset > 840 ||
    new Date(+time + +offset * 60_000).toISOString().slice(0, 10) !== day) return;
  return { day, challengeId, time: +time, offset: +offset };
}

export function evidencePath(uid: string, item: Evidence) {
  return [uid, item.day, item.challengeId, item.time + '_' + item.offset + '.jpg'].join('/');
}

export function retryDelay(failures: number) {
  return Math.min(60_000, 3000 * 2 ** Math.min(5, failures));
}

export function alreadyUploaded(error: unknown) {
  if (!error || typeof error !== 'object') return false;
  const e = error as { status?: number; statusCode?: string | number; code?: string };
  return e.status === 409 || String(e.statusCode) === '409' ||
    ['Duplicate', 'KeyAlreadyExists'].includes(e.code ?? String(e.statusCode));
}

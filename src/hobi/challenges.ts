import type { Assignment, Challenge, Hobby } from './daily';

type Request = {
  day: string;
  interests: Hobby[];
  previousId?: string;
  recent: string[];
};

class ChallengeError extends Error {}
const unavailable = 'Hobi no pudo preparar tu reto. Inténtalo de nuevo en unos minutos.';

export function challengeMessage(error: unknown) {
  return error instanceof ChallengeError ? error.message :
    'No pudimos conectar con Hobi. Revisa tu conexión e inténtalo de nuevo.';
}

function validText(value: unknown, max: number) {
  return typeof value === 'string' && value.trim() !== '' && [...value].length <= max;
}

function isChallenge(value: unknown, interests: Hobby[]): value is Challenge {
  if (!value || typeof value !== 'object') return false;
  const ch = value as Partial<Challenge>;
  return typeof ch.id === 'string' && /^[a-zA-Z0-9_-]{1,64}$/.test(ch.id) &&
    !!ch.hobby && interests.includes(ch.hobby) && validText(ch.title, 80) &&
    validText(ch.description, 400) && validText(ch.place, 80) &&
    typeof ch.minutes === 'number' && Number.isInteger(ch.minutes) && ch.minutes >= 5 && ch.minutes <= 15 &&
    Array.isArray(ch.steps) && ch.steps.length === 3 && ch.steps.every(step => validText(step, 240));
}

export function recentIds(ids: string[]) {
  return [...new Set(ids)].slice(0, 100);
}

export async function requestChallenge(origin: string, input: Request, signal: AbortSignal, token?: string): Promise<Challenge> {
  if (!origin || (token && !/^https:\/\/[a-zA-Z0-9.-]+(?::\d+)?$/.test(origin))) throw new ChallengeError(unavailable);
  const { day, interests, previousId } = input;
  const recent = recentIds(previousId ? [previousId, ...input.recent] : input.recent);
  const action = previousId ? 'swap' : 'daily';
  let response: Response;
  let data;
  try {
    response = await fetch(origin + '/v1/challenges/' + action, {
      method: 'POST',
      redirect: 'error',
      headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: 'Bearer ' + token } : {}) },
      body: JSON.stringify({ day, interests, recent, previousId }),
      signal,
    });
    data = await response.json();
  } catch {
    throw new ChallengeError('No pudimos conectar con Hobi. Revisa tu conexión e inténtalo de nuevo.');
  }
  if (!response.ok) {
    const code = data?.error;
    if (previousId && response.status === 409 && (code === 'challenge_mismatch' || code === 'already_swapped')) {
      // The local server may have restarted, or committed a change before we lost the connection.
      const excluded = code === 'already_swapped' ? recent.filter(id => id !== previousId) : recent;
      return requestChallenge(origin, { day, interests, recent: excluded }, signal, token);
    }
    if (code === 'in_progress') throw new ChallengeError('Tu reto se está preparando. Vuelve a intentarlo en unos segundos.');
    if (code === 'invalid_day') throw new ChallengeError('Revisa la fecha y la hora de tu teléfono.');
    if (response.status === 429) throw new ChallengeError('Espera un minuto antes de volver a intentarlo.');
    throw new ChallengeError(unavailable);
  }
  if (!isChallenge(data, interests) || recent.includes(data.id)) {
    throw new ChallengeError('El reto recibido no encaja con tu selección. Vuelve a intentarlo.');
  }
  return cleanSteps(data);
}

export function restoreDay(day: string, data: unknown, supported: readonly Hobby[]) {
  if (!data || typeof data !== 'object') throw new ChallengeError(unavailable);
  const row = data as { challenge: unknown; swapped: boolean; photo: string | null; recent: string[] };
  if (!Array.isArray(row.recent) || !row.recent.every(id => typeof id === 'string') ||
      typeof row.swapped !== 'boolean' || !(row.photo === null || typeof row.photo === 'string')) {
    throw new ChallengeError(unavailable);
  }
  if (row.challenge === null) return { recent: row.recent };
  // Current preferences can differ from the ones used to generate today's saved assignment.
  if (!isChallenge(row.challenge, [...supported])) throw new ChallengeError(unavailable);
  const challenge = cleanSteps(row.challenge);
  const assignment: Assignment = { day, challenge, swapped: row.swapped, source: 'ai' };
  const entry = row.photo ? { day, challenge, photo: row.photo } : undefined;
  return { assignment, entry, recent: row.recent };
}

function cleanSteps(data: Challenge): Challenge {
  // The detail screen already numbers the steps. Some models include the numbers too.
  const [first, second, third] = data.steps.map(step => step.trim().replace(/^[1-3][.)]\s+(?=\S)/, ''));
  return { ...data, steps: [first, second, third] };
}

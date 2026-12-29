export const hobbies = ['Fotografía', 'Dibujo', 'Cocina', 'Deporte', 'Música', 'Lectura', 'Jardinería', 'Manualidades'] as const;
export type Hobby = typeof hobbies[number];

export type Challenge = {
  id: string;
  hobby: Hobby;
  title: string;
  description: string;
  minutes: number;
  place: string;
  steps: [string, string, string];
};

export type Entry = { day: string; challenge: Challenge; photo: string };
export type Assignment = { day: string; challenge: Challenge; swapped: boolean; source?: 'ai' };

// Older profiles may still have an unfinished sample. Completed photos always keep their original challenge.
export function currentAssignment(day: string, saved?: Assignment, entry?: Entry): Assignment | undefined {
  if (entry?.day === day) return { day, challenge: entry.challenge, swapped: saved?.day === day && saved.swapped };
  if (saved?.day === day && saved.source === 'ai') return saved;
}

export function localDay(date = new Date()) {
  return [date.getFullYear(), date.getMonth() + 1, date.getDate()]
    .map(n => String(n).padStart(2, '0')).join('-');
}

export function untilMidnight(now = new Date()) {
  return new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1).getTime() - now.getTime();
}

export function shiftDay(day: string, offset: number) {
  const date = new Date(day + 'T12:00:00');
  date.setDate(date.getDate() + offset);
  return localDay(date);
}

export function monday(day: string) {
  return shiftDay(day, -((new Date(day + 'T12:00:00').getDay() + 6) % 7));
}

// Interpret the local YYYY-MM-DD label as a calendar day, independent of DST.
function dayNumber(day: string) {
  return Date.parse(day) / 86_400_000;
}

// Use the Monday of the current week as the origin.
function weekNumber(day: number, monday: number) {
  return Math.floor((day - monday) / 7);
}

// Count completed days only. A missed day can bridge a gap once per calendar week.
export function progress(entries: Pick<Entry, 'day'>[], today: string) {
  const done = new Set(entries.map(e => e.day));
  const week = monday(today);
  let streak = 0;
  const weekStart = dayNumber(week);
  let previous: number | undefined;
  let forgiven: number | undefined;
  // Include today as a boundary. It cannot be missed before midnight.
  for (const day of [...done].filter(d => d < today).sort().concat(today)) {
    const current = dayNumber(day);
    if (previous !== undefined) {
      for (let missing = previous + 1; missing < current; missing++) {
        const bucket = weekNumber(missing, weekStart);
        if (forgiven === bucket) {
          streak = 0;
          break;
        }
        forgiven = bucket;
      }
    }
    if (done.has(day)) streak++;
    previous = current;
  }
  return {
    streak, available: forgiven !== 0,
    days: Array.from({ length: 7 }, (_, i) => {
      const day = shiftDay(week, i);
      return { day, done: done.has(day), today: day === today };
    }),
  };
}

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

export function localDay(date = new Date()) {
  return [date.getFullYear(), date.getMonth() + 1, date.getDate()]
    .map(n => String(n).padStart(2, '0')).join('-');
}

export function shiftDay(day: string, offset: number) {
  const date = new Date(day + 'T12:00:00');
  date.setDate(date.getDate() + offset);
  return localDay(date);
}

export function monday(day: string) {
  return shiftDay(day, -((new Date(day + 'T12:00:00').getDay() + 6) % 7));
}

// Count completed days only. A missed day can bridge a gap once per calendar week.
export function progress(entries: Pick<Entry, 'day'>[], today: string) {
  const done = new Set(entries.map(e => e.day));
  const week = monday(today);
  let streak = 0;
  let previous = '';
  let forgiven = '';
  // Include today as a boundary. It cannot be missed before midnight.
  for (const day of [...done].filter(d => d < today).sort().concat(today)) {
    if (previous) {
      for (let missing = shiftDay(previous, 1); missing < day; missing = shiftDay(missing, 1)) {
        const bucket = monday(missing);
        if (forgiven === bucket) {
          streak = 0;
          break;
        }
        forgiven = bucket;
      }
    }
    if (done.has(day)) streak++;
    previous = day;
  }
  return {
    streak, available: forgiven !== week,
    days: Array.from({ length: 7 }, (_, i) => {
      const day = shiftDay(week, i);
      return { day, done: done.has(day), today: day === today };
    }),
  };
}

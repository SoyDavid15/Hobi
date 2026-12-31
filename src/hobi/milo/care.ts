export const actions = ['feed', 'play', 'pet'] as const;
export type Care = typeof actions[number];
export type Memory = {
  stars: number;
  visits: Partial<Record<Care, { at: number; day: string }>>;
};
export const initial: Memory = { stars: 0, visits: {} };
export const levelSize = 6;
export const challengeStars = 3;

// Care can be repeated freely. Only the first of each kind earns a star each local day.
export function careFor(memory: Memory, action: Care, at: number, day: string): Memory {
  const added = memory.visits[action]?.day === day ? 0 : 1;
  return {
    stars: memory.stars + added,
    visits: { ...memory.visits, [action]: { at, day } },
  };
}

export function companion(memory: Memory, at: number, completed: number, today: boolean) {
  function meter(action: Care, start: number, hours: number) {
    const visit = memory.visits[action];
    const elapsed = visit ? Math.max(0, at - visit.at) / 3600000 : 0;
    const value = visit ? Math.max(12, 100 - elapsed * 100 / hours) : start;
    return Math.round(Math.min(100, value + (today ? 25 : 0)));
  }
  const meters = { feed: meter('feed', 48, 30), play: meter('play', 62, 36), pet: meter('pet', 75, 42) };
  const stars = memory.stars + completed * challengeStars;
  const needs = actions.reduce((a, b) => meters[a] <= meters[b] ? a : b);
  return {
    meters, needs, level: 1 + Math.floor(stars / levelSize), progress: stars % levelSize,
    sleepy: meters[needs] < 30, happy: meters[needs] >= 75,
  };
}

// Store the entire session in the platform's encrypted keychain, split into
// small chunks so that large JWTs also fit on devices with small values limits.
type SecretStore = {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
  removeItem(key: string): Promise<void>;
};

const chunk = 450;
function meta(value: string | null): { version: string; count: number } | null {
  if (!value) return null;
  try {
    const m = JSON.parse(value);
    return /^\d+-\d+$/.test(m.version) && Number.isInteger(m.count) && m.count > 0 && m.count <= 64 ? m : null;
  } catch { return null; }
}
export function createSessionStorage(storage: SecretStore) {
  async function clear(key: string, m: ReturnType<typeof meta>) {
    if (m) await Promise.all(Array.from({ length: m.count }, (_, i) =>
      storage.removeItem(`${key}.${m.version}.${i}`)));
  }
  return {
    async getItem(key: string) {
      const m = meta(await storage.getItem(key));
      if (!m) return null;
      const values = await Promise.all(Array.from({ length: m.count }, (_, i) =>
        storage.getItem(`${key}.${m.version}.${i}`)));
      return values.some(v => v === null) ? null : values.join('');
    },
    async setItem(key: string, value: string) {
      const characters = Array.from(value);
      const count = Math.ceil(characters.length / chunk);
      if (!count || count > 64) throw new Error('Invalid session size');
      const old = meta(await storage.getItem(key));
      const m = { version: `${Date.now()}-${Math.floor(Math.random() * 1e9)}`, count };
      try {
        const writes = await Promise.allSettled(Array.from({ length: count }, (_, i) =>
          storage.setItem(`${key}.${m.version}.${i}`, characters.slice(i * chunk, (i + 1) * chunk).join(''))));
        if (writes.some(result => result.status === 'rejected')) throw new Error('Secure storage write failed');
        await storage.setItem(key, JSON.stringify(m));
      } catch (e) { await clear(key, m).catch(() => {}); throw e; }
      await clear(key, old).catch(() => {});
    },
    async removeItem(key: string) {
      const m = meta(await storage.getItem(key));
      await storage.removeItem(key);
      await clear(key, m);
    },
  };
}

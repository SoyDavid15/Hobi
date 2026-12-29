import 'react-native-url-polyfill/auto';
import { createClient, processLock } from '@supabase/supabase-js';
import { Platform } from 'react-native';

import * as SecureStore from 'expo-secure-store';
import { createSessionStorage } from './session-storage';
import { timedFetch } from './network';

const secureOptions = { keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY };
const sessionStorage = createSessionStorage({
  getItem: key => SecureStore.getItemAsync(key, secureOptions),
  setItem: (key, value) => SecureStore.setItemAsync(key, value, secureOptions),
  removeItem: key => SecureStore.deleteItemAsync(key, secureOptions),
});

const url = process.env.EXPO_PUBLIC_SUPABASE_URL?.trim();
const key = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim();
const apiUrl = process.env.EXPO_PUBLIC_HOBI_API_URL?.trim().replace(/\/$/, '');
export const cloudConfigured = !!url && !!key &&
  /^https:\/\/[a-z0-9]+\.supabase\.co$/.test(url) && key.startsWith('sb_publishable_');

export const supabase = cloudConfigured ? createClient(url!, key!, {
  global: { fetch: timedFetch(fetch.bind(globalThis)) },
  auth: {
    storage: Platform.OS === 'web' ? undefined : sessionStorage,
    persistSession: Platform.OS !== 'web',
    autoRefreshToken: true,
    detectSessionInUrl: false,
    flowType: 'pkce',
    lock: processLock,
  },
}) : null;

export class ApiError extends Error {
  constructor(public code: string) { super(code); }
}

let serviceReady = false;

export async function challengeAccess(userId: string) {
  if (!supabase || !apiUrl || !/^https:\/\/[a-zA-Z0-9.-]+(?::\d+)?$/.test(apiUrl)) throw new ApiError('unconfigured');
  // A newly provisioned App Service can still be serving its default HTML site.
  if (!serviceReady) {
    const response = await timedFetch(fetch.bind(globalThis), 12000)(apiUrl + '/health', { redirect: 'error' });
    if (!response.ok || !response.headers.get('content-type')?.startsWith('application/json') ||
        (await response.json()).status !== 'ok') throw new ApiError('unavailable');
    serviceReady = true;
  }
  const { data, error } = await supabase.auth.getSession();
  if (error || !data.session || data.session.user.id !== userId) throw new ApiError('unauthorized');
  return { origin: apiUrl, token: data.session.access_token };
}

export async function completeChallenge<T>(userId: string, payload: object): Promise<T> {
  const { origin, token } = await challengeAccess(userId);
  const response = await timedFetch(fetch.bind(globalThis))(origin + '/v1/challenges/complete', {
    method: 'POST', redirect: 'error',
    headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
    body: JSON.stringify(payload),
  });
  if (!response.ok) {
    const body = await response.json().catch(() => null);
    throw new ApiError(body?.error ?? 'request_failed');
  }
  return response.json();
}

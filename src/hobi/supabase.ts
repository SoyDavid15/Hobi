import 'react-native-url-polyfill/auto';
import { createClient, processLock } from '@supabase/supabase-js';
import { Platform } from 'react-native';

import * as SecureStore from 'expo-secure-store';
import { createSessionStorage } from './session-storage';
import { timedFetch } from './network';

const secureOptions = { keychainAccessible: SecureStore.AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY };
const sessionStorage = createSessionStorage({
  getItem: key => SecureStore.getItemAsync(key, secureOptions),
  setItem: (key, value) => SecureStore.setItemAsync(key, value, secureOptions),
  removeItem: key => SecureStore.deleteItemAsync(key, secureOptions),
});

const url = process.env.EXPO_PUBLIC_SUPABASE_URL?.trim();
const key = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim();
const apiUrl = process.env.EXPO_PUBLIC_HOBI_API_URL?.trim().replace(/\/$/, '');
export const cloudConfigured = Platform.OS !== 'web' && !!url && !!key &&
  /^https:\/\/[a-z0-9]+\.supabase\.co$/.test(url) && key.startsWith('sb_publishable_');

export const supabase = cloudConfigured ? createClient(url!, key!, {
  global: { fetch: timedFetch(fetch.bind(globalThis)) },
  auth: {
    storage: sessionStorage,
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: false,
    flowType: 'pkce',
    lock: processLock,
  },
}) : null;

export class ApiError extends Error {
  constructor(public code: string) { super(code); }
}

export async function hobiApi<T>(route: string, payload: object): Promise<T> {
  if (!supabase || !apiUrl || !/^https:\/\/[a-zA-Z0-9.-]+(?::\d+)?$/.test(apiUrl)) {
    throw new ApiError('unconfigured');
  }
  const { data, error } = await supabase.auth.getSession();
  if (error || !data.session) throw new ApiError('unauthorized');
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 48000);
  try {
    const response = await fetch(apiUrl + '/v1/challenges/' + route, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + data.session.access_token },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
    const result = await response.json();
    if (!response.ok) throw new ApiError(typeof result.error === 'string' ? result.error : 'request_failed');
    return result as T;
  } finally { clearTimeout(timeout); }
}

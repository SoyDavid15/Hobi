import { createContext, useContext, type ReactNode } from 'react';
import { Text, View } from 'react-native';
import { useCloudProfile } from './cloud-profile';
import { cloudConfigured } from './supabase';
import type { Assignment, Entry, Hobby } from './daily';

export type Profile = {
  username: string;
  name: string;
  signedIn: boolean;
  interests: Hobby[];
  assignment?: Assignment;
  entries: Entry[];
  hour: string;
  reminder: string;
  alerts: boolean;
  shareWithFriends: boolean;
  avatar?: string;
};

const HobiContext = createContext<ReturnType<typeof useCloudProfile> | null>(null);

function CloudProvider({ children }: { children: ReactNode }) {
  const value = useCloudProfile();
  return <HobiContext.Provider value={value}>{children}</HobiContext.Provider>;
}

export function HobiProvider({ children }: { children: ReactNode }) {
  if (cloudConfigured) return <CloudProvider>{children}</CloudProvider>;
  return <View style={{ flex: 1, justifyContent: 'center', padding: 24 }}>
    <Text accessibilityRole="alert">Hobi aún no tiene configurada la conexión con Supabase.</Text>
  </View>;
}

export function useHobi() {
  const value = useContext(HobiContext);
  if (!value) throw new Error('Missing HobiProvider');
  return value;
}

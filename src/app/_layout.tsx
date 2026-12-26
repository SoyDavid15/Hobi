import { Fraunces_700Bold } from '@expo-google-fonts/fraunces/700Bold';
import { PlusJakartaSans_500Medium } from '@expo-google-fonts/plus-jakarta-sans/500Medium';
import { PlusJakartaSans_700Bold } from '@expo-google-fonts/plus-jakarta-sans/700Bold';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { ActivityIndicator, Platform, View } from 'react-native';

import '@/global.css';
import { MotionProvider, PopIn, useMotionReduced } from '@/hobi/motion';
import { HobiProvider, useHobi } from '@/hobi/store';
import { Action, c, ErrorMessage, s } from '@/hobi/ui';

function Navigation() {
  const reduced = useMotionReduced();
  const { profile, ready, error, dismiss, assignment } = useHobi();
  const onboarded = profile.signedIn && profile.interests.length >= 3;
  return <View style={[{ flex: 1, backgroundColor: c.cream }, Platform.OS === 'web' && {
    width: '100%', maxWidth: 460, alignSelf: 'center', boxShadow: '0 0 65px #15344119',
  }]}>
    <StatusBar style="dark" />
    {ready ? <Stack screenOptions={{
      headerShown: false, contentStyle: { backgroundColor: c.cream },
      animation: 'fade', animationMatchesGesture: true,
    }}>
      <Stack.Protected guard={onboarded}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="evidencia" options={{ animation: reduced ? 'fade' : 'slide_from_bottom' }} />
        <Stack.Screen name="completado" options={{ contentStyle: { backgroundColor: c.teal } }} />
      </Stack.Protected>
      <Stack.Protected guard={!profile.signedIn}>
        <Stack.Screen name="cuenta" />
      </Stack.Protected>
      <Stack.Protected guard={profile.signedIn}>
        <Stack.Screen name="pasatiempos" options={{ animation: reduced ? 'fade' : 'slide_from_right' }} />
      </Stack.Protected>
    </Stack> : <ActivityIndicator accessible accessibilityLabel="Cargando perfil" style={{ flex: 1 }} color={c.teal} />}
    {!!error && <PopIn style={[s.card, { paddingBottom: 32, backgroundColor: c.peach }]}>
      <ErrorMessage message={error} />
      <Action label={!ready || (onboarded && !assignment) ? 'Reintentar' : 'Cerrar'} onPress={dismiss} />
    </PopIn>}
  </View>;
}

export default function Layout() {
  useEffect(() => {
    if (process.env.EXPO_OS === 'web') document.documentElement.lang = 'es';
  }, []);
  const [loaded, error] = useFonts({
    Fraunces: Fraunces_700Bold, Jakarta: PlusJakartaSans_500Medium, JakartaBold: PlusJakartaSans_700Bold,
  });
  if (!loaded && !error) return null;
  return <View style={{ flex: 1, backgroundColor: '#E8EDE6' }}>
    <MotionProvider><HobiProvider><Navigation /></HobiProvider></MotionProvider>
  </View>;
}

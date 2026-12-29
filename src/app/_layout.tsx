import { Fraunces_700Bold } from '@expo-google-fonts/fraunces/700Bold';
import { PlusJakartaSans_500Medium } from '@expo-google-fonts/plus-jakarta-sans/500Medium';
import { PlusJakartaSans_700Bold } from '@expo-google-fonts/plus-jakarta-sans/700Bold';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { Platform, View } from 'react-native';
import { HappyFace, LoadingBall } from '@/hobi/feedback';

import '@/global.css';
import { useAlertNavigation } from '@/hobi/alerts';
import { MotionProvider, PopIn, useMotionReduced } from '@/hobi/motion';
import { HobiProvider, useHobi } from '@/hobi/store';
import { Action, c, ErrorMessage, s, T } from '@/hobi/ui';

function Navigation() {
  const reduced = useMotionReduced();
  const { profile, ready, error, dismiss, assignment, celebration, setCelebration } = useHobi();
  useEffect(() => {
    if (!celebration) return;
    const timer = setTimeout(() => setCelebration(''), 4200);
    return () => clearTimeout(timer);
  }, [celebration, setCelebration]);
  const onboarded = profile.signedIn && !!profile.username && profile.interests.length >= 3;
  useAlertNavigation(ready && onboarded);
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
    </Stack> : <View style={[s.center, { flex: 1 }]}><LoadingBall label="Cargando tu perfil…" /></View>}
    {!!celebration && <PopIn key={celebration} style={[s.card, s.row, s.shadow, {
      position: 'absolute', bottom: 42, left: 14, right: 14, backgroundColor: c.teal, padding: 12,
    }]}>
      <HappyFace />
      <View style={{ flex: 1, alignItems: 'flex-start' }}>
        <T accessibilityRole="alert" accessibilityLiveRegion="polite" serif size={23} color={c.cream}>¡Reto completado!</T>
        <Action light label="Cerrar" accessibilityLabel="Cerrar celebración" onPress={() => setCelebration('')} />
      </View>
    </PopIn>}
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
  return <View style={{ flex: 1, backgroundColor: '#E8EDE6' }}>
    <MotionProvider><HobiProvider>{loaded || error ? <Navigation /> :
      <View style={[s.center, { flex: 1, backgroundColor: c.cream }]}><LoadingBall label="Abriendo Hobi…" /></View>
    }</HobiProvider></MotionProvider>
  </View>;
}

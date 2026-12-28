import { Image } from 'expo-image';
import { router } from 'expo-router';
import { ArrowLeft, ArrowRight, BookOpen, Camera, ChefHat, Dumbbell, Music2, Pencil, Scissors, Sprout } from 'lucide-react-native';
import { useEffect, type ReactNode } from 'react';
import { AccessibilityInfo, Pressable, StyleSheet, Text, View, type TextProps } from 'react-native';
import Animated from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { pageEntrance, ScalePressable, useMotionReduced } from './motion';
import { useHobi } from './store';

export const c = {
  cream: '#FFF6EA', paper: '#FFFDF5', teal: '#0E4A56', blue: '#176B78', mist: '#C9E2E0',
  coral: '#FF7A59', sun: '#FFC24B', peach: '#FFE3D3', ink: '#153441', muted: '#526D73', line: '#EBDECC',
};
export const icons = {
  Fotografía: Camera, Dibujo: Pencil, Cocina: ChefHat, Deporte: Dumbbell,
  Música: Music2, Lectura: BookOpen, Jardinería: Sprout, Manualidades: Scissors,
};
export const s = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  between: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  center: { justifyContent: 'center', alignItems: 'center' },
  card: { backgroundColor: c.paper, borderRadius: 24, padding: 19, gap: 12 },
  shadow: { boxShadow: '0 8px 22px rgba(49,53,43,0.08)' },
  field: { borderRadius: 18, borderColor: c.muted, borderWidth: 1.5, paddingHorizontal: 18,
    minHeight: 56, paddingVertical: 10, backgroundColor: c.paper, fontFamily: 'Jakarta', color: c.ink, fontSize: 16 },
  circle: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
  tag: { maxWidth: '100%', paddingHorizontal: 14, paddingVertical: 7, borderRadius: 30, backgroundColor: c.mist, alignSelf: 'flex-start' },
});

export function T({ size = 15, color = c.ink, bold, serif, style, ...props }: TextProps & {
  size?: number; color?: string; bold?: boolean; serif?: boolean;
}) {
  return <Text {...props} style={[{
    color, flexShrink: 1, fontSize: size, lineHeight: Math.round(size * (serif ? 1.16 : 1.42)),
    fontFamily: serif ? 'Fraunces' : bold ? 'JakartaBold' : 'Jakarta',
    letterSpacing: serif ? -size * 0.027 : 0, includeFontPadding: false,
  }, style]} />;
}

export function ErrorMessage({ message }: { message: string }) {
  useEffect(() => {
    if (process.env.EXPO_OS === 'ios') AccessibilityInfo.announceForAccessibility(message);
  }, [message]);
  return <T selectable accessibilityRole="alert" accessibilityLiveRegion="assertive">{message}</T>;
}

export function Page({ children, dark, tabs, step }: {
  children: ReactNode; dark?: boolean; tabs?: boolean; step?: boolean;
}) {
  const reduced = useMotionReduced();
  const animateContent = !reduced && (step || (process.env.EXPO_OS === 'web' && !tabs));
  return <SafeAreaView edges={tabs ? ['top'] : ['top', 'bottom']} style={{ flex: 1, backgroundColor: dark ? c.teal : c.cream }}>
    <Animated.ScrollView style={animateContent ? pageEntrance : undefined}
      automaticallyAdjustKeyboardInsets keyboardShouldPersistTaps="handled"
      contentContainerStyle={{ flexGrow: 1, paddingHorizontal: 23, paddingTop: 18, paddingBottom: 22, gap: 18 }}>
      {children}
    </Animated.ScrollView>
  </SafeAreaView>;
}

export function Brand({ dark }: { dark?: boolean }) {
  return <View style={[s.row, { gap: 9 }]}>
    <View style={{ width: 32, height: 32, backgroundColor: c.sun, borderRadius: 18 }}>
      <View style={{ width: 21, height: 21, borderRadius: 15, backgroundColor: dark ? c.coral : c.teal, top: 6, left: 14 }} />
    </View>
    <T serif size={29} color={dark ? c.paper : c.teal}>hobi</T>
  </View>;
}

export function Avatar() {
  const { profile } = useHobi();
  return <Pressable accessibilityRole="button" accessibilityLabel="Abrir perfil" onPress={() => router.navigate('/perfil')}
    style={[s.circle, { backgroundColor: c.coral }]}>
    {profile.avatar ? <Image cachePolicy="memory" aria-hidden source={{ uri: profile.avatar }} style={s.circle} /> :
      <T bold size={18} maxFontSizeMultiplier={1.6}>{profile.name.charAt(0).toUpperCase()}</T>}
  </Pressable>;
}

export function Back() {
  return <Pressable accessibilityRole="button" accessibilityLabel="Volver"
    onPress={() => router.canGoBack() ? router.back() : router.replace('/')}
    style={[s.circle, { backgroundColor: c.paper, borderWidth: 1, borderColor: c.line }]}>
    <ArrowLeft aria-hidden color={c.teal} size={21} />
  </Pressable>;
}

export function Button({ label, onPress, disabled, arrow = true }: {
  label: string; onPress: () => void; disabled?: boolean; arrow?: boolean;
}) {
  return <ScalePressable accessibilityRole="button" accessibilityLabel={label} disabled={disabled} onPress={onPress}
    style={{ borderRadius: 32 }}
    surfaceStyle={[s.row, s.center, { minHeight: 56, borderRadius: 32, paddingHorizontal: 18,
      paddingVertical: 12, backgroundColor: disabled ? c.line : c.coral }]}>
    <T bold size={17} style={{ textAlign: 'center' }}>{label}</T>
    {arrow && <ArrowRight aria-hidden color={c.ink} strokeWidth={2.6} size={19} />}
  </ScalePressable>;
}

export function Action({ label, onPress, light, disabled, accessibilityLabel }: {
  label: string; onPress: () => void; light?: boolean; disabled?: boolean; accessibilityLabel?: string;
}) {
  return <Pressable onPress={onPress} disabled={disabled} accessibilityRole="button" accessibilityLabel={accessibilityLabel ?? label}
    style={[s.center, { minHeight: 48, minWidth: 48, maxWidth: '100%' }]}>
    <T bold color={light ? c.mist : c.blue} size={14} style={{ textAlign: 'center' }}>{label}</T>
  </Pressable>;
}

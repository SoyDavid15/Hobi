import { Redirect, router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Image, View } from 'react-native';

import { Treat } from '@/hobi/milo/art';
import { challengeStars } from '@/hobi/milo/care';
import { Celebration } from '@/hobi/milo/habitat';
import { PopIn } from '@/hobi/motion';
import { useHobi } from '@/hobi/store';
import { Action, Brand, Button, c, Page, s, T } from '@/hobi/ui';

export default function Completed() {
  const { entry, profile, stats } = useHobi();
  if (!entry) return <Redirect href="/" />;
  return <Page dark>
    <StatusBar style="light" />
    <View style={{ position: 'absolute', right: 28, top: -48, borderRadius: 55, width: 100, height: 100, backgroundColor: c.sun }} />
    <View style={s.between}>
      <Brand dark /><View style={[s.tag, { backgroundColor: c.coral }]}><T bold size={12}>Reto completado</T></View>
    </View>
    <View style={{ gap: 10, flexGrow: 1, justifyContent: 'center' }}>
      <View style={s.between}>
        <T accessibilityRole="header" serif size={38} color={c.cream} style={{ flexGrow: 1, flexBasis: 182 }}>¡Lo hiciste,{'\n'}{profile.name.split(' ')[0]}!</T>
        <Celebration completed={profile.entries.length} />
      </View>
      <T size={16} color={c.mist}>{entry.challenge.minutes} minutos para ti. Eso cuenta.</T>
      <PopIn variant="badge" delay={200} style={[s.row, { gap: 5 }]}>
        <Treat kind="star" size={22} />
        <T bold size={14} color={c.sun}>+{challengeStars} estrellas de amistad con Hobi</T>
      </PopIn>
    </View>
    <PopIn variant="photo" delay={80}>
      <Image accessible accessibilityLabel={'Evidencia de ' + entry.challenge.title}
        style={{ borderRadius: 28, width: '100%', aspectRatio: 1.48 }} source={{ uri: entry.photo }} />
      <PopIn variant="badge" delay={200} style={[s.tag, { position: 'absolute', left: 14, top: 14, maxWidth: '90%', backgroundColor: c.teal }]}>
        <T bold size={12} color={c.cream}>✓ Evidencia guardada</T>
      </PopIn>
    </PopIn>
    <PopIn delay={160} style={[s.card, s.row]}>
      <View aria-hidden style={[s.center, { minWidth: 48, minHeight: 48, padding: 6, borderRadius: 26, backgroundColor: c.sun }]}>
        <T serif size={23} maxFontSizeMultiplier={1.3}>{stats.streak}</T>
      </View>
      <View style={{ flex: 1, gap: 4 }}>
        <T bold size={18}>Racha de {stats.streak} {stats.streak === 1 ? 'día' : 'días'}</T>
        <T size={13} color={c.muted}>{stats.available ? 'Tu perdón de esta semana sigue disponible.' : 'Ya usaste el perdón de esta semana.'}</T>
      </View>
    </PopIn>
    <Button label="Ver mi progreso" arrow={false} onPress={() => router.replace('/progreso')} />
    <Action light label="Volver al inicio" onPress={() => router.replace('/')} />
  </Page>;
}

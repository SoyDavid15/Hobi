import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { HobbyChoice } from '@/hobi/hobby-choice';
import { useHobi } from '@/hobi/store';
import { Back, Button, c, Page, s, T } from '@/hobi/ui';

export default function Interests() {
  const { profile, update } = useHobi();
  const [selected, select] = useState(profile.interests);
  const [busy, setBusy] = useState(false);
  return <Page>
    <View style={s.between}><Back /><T bold color={c.blue}>Tus pasatiempos</T></View>
    <T accessibilityRole="header" serif size={35}>¿Qué te gustaría hacer?</T>
    <T color={c.muted}>Elige al menos 3 pasatiempos. Los cambios se aplicarán al próximo reto.</T>
    <HobbyChoice selected={selected} select={select} />
    <Button label="Guardar cambios" disabled={busy || selected.length < 3} onPress={async () => {
      setBusy(true);
      if (await update({ interests: selected })) router.replace('/perfil');
      setBusy(false);
    }} />
  </Page>;
}

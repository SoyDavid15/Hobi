import { router } from 'expo-router';
import { Camera } from 'lucide-react-native';
import { View } from 'react-native';
import { ChallengeCard, Change } from '@/hobi/challenge-view';
import { useHobi } from '@/hobi/store';
import { Avatar, Back, Button, c, Page, s, T } from '@/hobi/ui';

export default function Detail() {
  const { assignment, entry, busy, pendingDays, day } = useHobi();
  const pending = pendingDays.includes(day);
  return <Page tabs>
    <View style={s.between}>
      <Back />
      <View style={[s.tag, { alignSelf: 'center' }]}><T size={12} color={c.teal} bold>RETO DEL DÍA</T></View>
      <Avatar />
    </View>
    <ChallengeCard detail />
    {assignment && !busy && <>
      <T accessibilityRole="header" aria-level={2} serif size={25}>Cómo va</T>
      {assignment.challenge.steps.map((step, i) => <View accessible accessibilityLabel={`Paso ${i + 1}. ${step}`} style={s.row} key={i}>
        <View style={[s.center, { minWidth: 32, minHeight: 32, backgroundColor: i === 2 ? c.coral : c.teal, borderRadius: 16 }]}>
          <T color={i === 2 ? c.ink : c.paper} bold>{i + 1}</T>
        </View>
        <View style={{ flex: 1 }}><T size={14}>{step}</T></View>
      </View>)}
      <View style={[s.card, s.row, { backgroundColor: c.peach, borderColor: c.coral, borderWidth: 1 }]}>
        <Camera aria-hidden color={c.teal} size={27} />
        <View style={{ flex: 1, gap: 4 }}>
          <T bold>{entry ? 'Evidencia guardada' : pending ? 'Envío pendiente' : 'Tu foto del reto'}</T>
          <T size={13}>{entry ? 'Ya completaste el reto de hoy.' : pending ? 'Volveremos a enviar tu foto automáticamente.' :
            'Haz una foto o elige una de tu galería para completar el reto y sumar a tu racha.'}</T>
        </View>
      </View>
      <Button label={entry ? 'Ver mi evidencia' : pending ? 'Ver envío' : 'Empezar reto'} onPress={() => router.push(entry ? '/completado' : '/evidencia')} />
      <Change />
    </>}
  </Page>;
}

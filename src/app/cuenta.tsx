import { useState } from 'react';
import { TextInput, View } from 'react-native';
import { Brand, Button, c, Page, s, T } from '@/hobi/ui';
import { Landscape } from '@/hobi/art';
import { useHobi } from '@/hobi/store';

export default function Account() {
  const { profile, update } = useHobi();
  const [name, setName] = useState('');
  const existing = profile.name;
  const submit = () => {
    if (existing || name.trim()) void update({ name: existing || name.trim(), signedIn: true });
  };
  return <Page>
    <View style={[s.between, { marginVertical: 6 }]}>
      <Brand /><T size={13} bold color={c.blue}>{existing ? 'Tu cuenta' : 'Paso 1 de 3'}</T>
    </View>
    <View style={{ flexGrow: 1, justifyContent: 'center', gap: 24 }}>
      <View aria-hidden style={{ width: '100%', aspectRatio: 360 / 231 }}><Landscape /></View>
      <View style={{ gap: 10 }}>
        <T accessibilityRole="header" serif size={39}>{existing ? 'Qué bueno verte, ' + existing + '.' : 'Menos scroll.\nMás de lo que amas.'}</T>
        <T size={16} color={c.muted}>Un reto al día para disfrutar tus pasatiempos en solo 5 a 15 minutos.</T>
      </View>
      {!existing && <View style={{ gap: 9 }}>
        <T bold>¿Cómo te llamas?</T>
        <TextInput accessibilityLabel="¿Cómo te llamas? Tu nombre" autoComplete="name" testID="nombre" style={s.field} placeholder="Tu nombre" placeholderTextColor={c.muted}
          value={name} onChangeText={setName} maxLength={30} autoCapitalize="words" onSubmitEditing={submit} returnKeyType="next" />
      </View>}
    </View>
    <View style={{ gap: 13 }}>
      <Button label={existing ? 'Continuar como ' + existing.split(' ')[0] : 'Crear mi perfil'} onPress={submit} disabled={!existing && !name.trim()} />
      <T size={12} color={c.muted} style={{ textAlign: 'center' }}>Perfil de prueba guardado solo en este dispositivo.</T>
    </View>
  </Page>;
}

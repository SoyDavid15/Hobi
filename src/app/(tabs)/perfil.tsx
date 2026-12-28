import { Image } from 'expo-image';
import { Host, Switch } from '@expo/ui';
import { router } from 'expo-router';
import { Camera, LockKeyhole } from 'lucide-react-native';
import { useState } from 'react';
import { Platform, Pressable, TextInput, View } from 'react-native';
import { schedule } from '@/hobi/alerts';
import { useHobi, type Profile } from '@/hobi/store';
import { Time } from '@/hobi/time';
import { Action, Brand, c, ErrorMessage, Page, s, T } from '@/hobi/ui';

export default function ProfileScreen() {
  const { profile, stats, update, cloud } = useHobi();
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(profile.name);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function settings(changes: Partial<Profile>) {
    if (busy) return;
    setBusy(true);
    setError('');
    try {
      await schedule({ ...profile, ...changes });
      await update(changes);
    } catch {
      setError('No se pudieron configurar los avisos. Revisa los permisos de Hobi en Android.');
    } finally { setBusy(false); }
  }

  return <Page tabs>
    <View style={s.between}>
      <Brand />
      <Action label={editing ? 'Cancelar' : 'Editar perfil'} onPress={() => { setName(profile.name); setEditing(!editing); }} />
    </View>
    <View style={[s.card, s.row, { backgroundColor: c.teal, gap: 16, flexWrap: 'wrap' }]}>
      <Pressable accessibilityLabel="Tomar foto de perfil" accessibilityRole="button"
        onPress={() => router.push({ pathname: '/evidencia', params: { avatar: '1' } })}
        style={[s.center, { backgroundColor: c.coral, width: 78, height: 78, borderRadius: 39 }]}>
        {profile.avatar ? <Image cachePolicy="memory" aria-hidden source={{ uri: profile.avatar }} style={{ width: 78, height: 78, borderRadius: 39 }} /> :
          <T size={40} serif maxFontSizeMultiplier={1.35}>{profile.name[0].toUpperCase()}</T>}
        <View style={[s.center, { position: 'absolute', bottom: 0, right: 0, backgroundColor: c.sun, width: 28, height: 28, borderRadius: 14 }]}>
          <Camera aria-hidden color={c.ink} size={16} />
        </View>
      </Pressable>
      <View style={{ flexGrow: 1, flexBasis: 164, gap: 7 }}>
        {editing ? <>
          <T accessibilityRole="header" bold color={c.paper}>Tu nombre</T>
          <TextInput autoFocus style={s.field} value={name} maxLength={30} onChangeText={setName} accessibilityLabel="Tu nombre" />
          {!name.trim() && <T accessibilityLiveRegion="polite" color={c.mist}>Escribe un nombre para guardar.</T>}
          <Action label="Guardar nombre" disabled={!name.trim()} light onPress={async () => {
            if (name.trim() && await update({ name: name.trim() })) setEditing(false);
          }} />
        </> : <>
          <T accessibilityRole="header" serif size={28} color={c.paper}>{profile.name}</T>
          <T size={13} color={c.mist}>{stats.streak} {stats.streak === 1 ? 'día' : 'días'} de racha · {profile.entries.length} {profile.entries.length === 1 ? 'reto' : 'retos'}</T>
          <View style={[s.tag, { backgroundColor: c.sun }]}><T bold size={12}>Nivel Explorador</T></View>
        </>}
      </View>
    </View>
    <View style={s.between}>
      <T accessibilityRole="header" aria-level={2} bold size={19}>Tus pasatiempos</T>
      <Action label="Editar" accessibilityLabel="Editar pasatiempos" onPress={() => router.push('/pasatiempos')} />
    </View>
    <View style={[s.row, { flexWrap: 'wrap', gap: 8 }]}>
      {profile.interests.map(h => <View key={h} style={s.tag}><T bold size={13} color={c.teal}>{h}</T></View>)}
      {profile.interests.length < 8 && <Pressable accessibilityRole="button" accessibilityLabel="Añadir pasatiempos"
        style={[s.tag, s.center, { minHeight: 48, backgroundColor: c.peach }]} onPress={() => router.push('/pasatiempos')}>
        <T bold size={13}>+ Añadir</T>
      </Pressable>}
    </View>
    <T accessibilityRole="header" aria-level={2} bold size={19}>Tus ajustes</T>
    <View style={[s.card, { gap: 5, paddingVertical: 10 }]}>
      <View style={s.between}>
        <T bold size={14}>Hora de tu reto</T><Time label="Hora de tu reto" disabled={busy} value={profile.hour} onChange={hour => settings({ hour })} />
      </View>
      <View style={[s.between, { minHeight: 50, borderTopWidth: 1, borderTopColor: c.line }]}>
        {Platform.OS === 'android' ? <Host matchContents={{ vertical: true }} style={{ width: '100%' }}>
          <Switch label="Avisos de reto y racha" value={profile.alerts} disabled={busy} onValueChange={alerts => settings({ alerts })} />
        </Host> : <><T bold size={14}>Avisos de reto y racha</T><T size={13} color={c.muted}>Solo Android</T></>}
      </View>
      {!!error && <ErrorMessage message={error} />}
      <View style={[s.between, { borderTopWidth: 1, borderTopColor: c.line }]}>
        <T bold size={14}>Recordatorio del día</T><Time label="Recordatorio del día" disabled={busy} value={profile.reminder} onChange={reminder => settings({ reminder })} />
      </View>
      <View style={[s.between, { borderTopWidth: 1, borderTopColor: c.line, minHeight: 48 }]}>
        <T bold size={14}>Privacidad de evidencias</T>
        <View style={s.row}><LockKeyhole aria-hidden color={c.blue} size={15} /><T size={13}>Solo tú</T></View>
      </View>
    </View>
    <View style={[s.card, { backgroundColor: c.peach, gap: 5 }]}>
      <View style={s.between}><T accessibilityRole="header" aria-level={2} bold size={16}>Tu cuenta</T>
        <Action label="Cerrar sesión" disabled={busy} onPress={() => settings({ signedIn: false, alerts: false })} />
      </View>
      <T size={13}>{cloud ? 'Tus fotos y progreso se guardan en tu cuenta privada.' : 'Perfil de prueba en este dispositivo. Al salir, tus fotos y tu progreso se conservan.'}</T>
    </View>
  </Page>;
}

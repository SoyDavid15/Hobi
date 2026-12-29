import { useFocusEffect } from 'expo-router';
import { Trash2 } from 'lucide-react-native';
import { useCallback, useRef, useState } from 'react';
import { Pressable, TextInput, View } from 'react-native';
import { useHobi } from './store';
import { Action, Button, ErrorMessage, s, T } from './ui';

export function DeleteAccount({ disabled }: { disabled: boolean }) {
  const { profile, deleteAccount } = useHobi();
  const [open, setOpen] = useState(false);
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const running = useRef(false);
  const close = useCallback(() => {
    setPassword(''); setError(''); setOpen(false);
  }, []);
  useFocusEffect(useCallback(() => close, [close]));

  async function confirm() {
    if (!open || disabled || !password || running.current) return;
    running.current = true; setBusy(true); setError('');
    try {
      const ok = await deleteAccount(password);
      if (!ok) setError('No se pudo eliminar tu cuenta. Revisa la contraseña y la conexión antes de volver a intentarlo.');
    } finally {
      setPassword(''); running.current = false; setBusy(false);
    }
  }

  if (!open) return <Pressable accessibilityRole="button" onPress={() => setOpen(true)} disabled={disabled || busy}
    style={[s.row, { minHeight: 48 }]}>
    <Trash2 aria-hidden size={18} color="#8C3022" /><T bold color="#8C3022">Eliminar cuenta</T>
  </Pressable>;

  return <View style={{ gap: 12, paddingVertical: 8 }}>
    <T accessibilityRole="header" bold size={18}>¿Seguro que quieres eliminar tu cuenta?</T>
    <T size={14}>Se borrarán la cuenta @{profile.username}, tus fotos, retos, racha y amistades. Los grupos que creaste desaparecerán para todos. Esta acción es permanente.</T>
    <T bold size={14}>Confirma con tu contraseña</T>
    <TextInput accessibilityLabel="Contraseña para eliminar la cuenta" autoCapitalize="none" autoCorrect={false}
      autoComplete="current-password" secureTextEntry value={password} maxLength={72}
      onChangeText={setPassword} editable={!busy} style={s.field} />
    {!!error && <ErrorMessage message={error} />}
    <Action label="Cancelar" onPress={close} disabled={busy} />
    <Button arrow={false} label={busy ? 'Eliminando…' : 'Sí, eliminar definitivamente'}
      disabled={busy || disabled || !password} onPress={confirm} />
  </View>;
}

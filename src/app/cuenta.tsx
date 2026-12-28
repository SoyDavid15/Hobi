import { useEffect, useRef, useState } from 'react';
import { useLocalSearchParams } from 'expo-router';
import { TextInput, View, Pressable } from 'react-native';
import { Eye, EyeOff } from 'lucide-react-native';
import { Action, Brand, Button, c, ErrorMessage, Page, s, T } from '@/hobi/ui';
import { Landscape } from '@/hobi/art';
import { useHobi } from '@/hobi/store';
import { PopIn } from '@/hobi/motion';

export default function Account() {
  const hobi = useHobi();
  if (hobi.cloud) return <CloudAccount authenticate={hobi.authenticate} confirmEmail={hobi.confirmEmail} />;
  return <DemoAccount />;
}

function DemoAccount() {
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

function CloudAccount({ authenticate, confirmEmail }: {
  confirmEmail: (code: string) => Promise<boolean>;
  authenticate: (email: string, password: string, name?: string) => Promise<'confirmed' | 'check_email'>;
}) {
  const [register, setRegister] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [visible, setVisible] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  let bytes = Infinity;
  try { bytes = encodeURIComponent(password).replace(/%[0-9A-F]{2}/g, 'x').length; } catch {}
  const { code } = useLocalSearchParams<{ code?: string }>();
  const attempted = useRef<string | undefined>(undefined);
  useEffect(() => {
    if (typeof code !== 'string' || attempted.current === code) return;
    attempted.current = code;
    confirmEmail(code).then(ok => { if (!ok) setNotice('Si ya confirmaste tu correo, inicia sesión con tu contraseña.'); })
      .catch(() => setNotice('Si ya confirmaste tu correo, inicia sesión con tu contraseña.'));
  }, [code, confirmEmail]);
  const valid = /^\S+@\S+\.\S+$/.test(email.trim()) && password.length >= (register ? 12 : 1) && bytes <= 72 && (!register || !!name.trim());

  function switchMode() {
    if (busy) return;
    setRegister(v => !v); setNotice(''); setError(''); setPassword(''); setVisible(false);
  }

  async function submit() {
    if (busy || !valid) return;
    setBusy(true); setError(''); setNotice('');
    try {
      const result = await authenticate(email.trim(), password, register ? name.trim() : undefined);
      setPassword(''); setVisible(false);
      if (result === 'check_email') {
        setRegister(false);
        setNotice('Revisa tu correo, confirma tu cuenta y vuelve aquí para iniciar sesión.');
      }
    } catch (e) {
      setError(e instanceof Error && (e.message.startsWith('No se pudo iniciar sesión.') || e.message.startsWith('No se pudo crear la cuenta.'))
        ? e.message : 'No pudimos continuar. Inténtalo de nuevo.');
    } finally { setBusy(false); }
  }

  return <Page>
    <View style={[s.between, { marginVertical: 6 }]}>
      <Brand /><T size={13} bold color={c.blue}>{register ? 'Paso 1 de 3' : 'Tu cuenta'}</T>
    </View>
    <PopIn key={String(register)} style={{ gap: 16 }}>
      <View aria-hidden style={{ width: '100%', maxHeight: 180, aspectRatio: 360 / 231, alignSelf: 'center' }}><Landscape /></View>
      <T accessibilityRole="header" serif size={35}>{register ? 'Haz espacio para lo que amas.' : 'Qué bueno verte.'}</T>
      <T color={c.muted}>{register ? 'Crea tu cuenta y empieza con un reto al día.' : 'Inicia sesión para continuar con tus retos.'}</T>
      {register && <View style={{ gap: 6 }}>
        <T bold>Tu nombre</T>
        <TextInput accessibilityLabel="Tu nombre" autoComplete="name" style={s.field} placeholder="¿Cómo te llamas?" placeholderTextColor={c.muted}
          value={name} onChangeText={setName} maxLength={30} autoCapitalize="words" editable={!busy} />
      </View>}
      <View style={{ gap: 6 }}>
        <T bold>Correo electrónico</T>
        <TextInput accessibilityLabel="Correo electrónico" autoComplete="email" keyboardType="email-address" autoCapitalize="none" autoCorrect={false}
          style={s.field} placeholder="tu@correo.com" placeholderTextColor={c.muted} value={email} onChangeText={setEmail} editable={!busy} />
      </View>
      <View style={{ gap: 6 }}>
        <T bold>Contraseña</T>
        <View style={[s.row, { gap: 8, alignItems: 'center' }]}>
          <TextInput accessibilityLabel="Contraseña" autoComplete={register ? 'new-password' : 'current-password'} secureTextEntry={!visible}
            autoCapitalize="none" autoCorrect={false} style={[s.field, { flex: 1 }]} value={password}
            onChangeText={setPassword} placeholder="Tu contraseña" placeholderTextColor={c.muted} editable={!busy}
            maxLength={72} returnKeyType="go" onSubmitEditing={submit} />
          <Pressable accessibilityRole="button" accessibilityLabel={visible ? 'Ocultar contraseña' : 'Mostrar contraseña'}
            style={s.circle} onPress={() => setVisible(v => !v)}>
            {visible ? <EyeOff color={c.teal} /> : <Eye color={c.teal} />}
          </Pressable>
        </View>
        {register && <T color={c.muted} size={12}>Usa una contraseña única de al menos 12 caracteres (máximo 72 bytes).</T>}
      </View>
      {!!error && <ErrorMessage message={error} />}
      {!!notice && <View style={[s.card, { backgroundColor: c.mist }]}><T accessibilityLiveRegion="polite">{notice}</T></View>}
      <Button label={busy ? 'Conectando…' : register ? 'Crear mi cuenta' : 'Iniciar sesión'} disabled={busy || !valid} onPress={submit} />
      <Action label={register ? 'Ya tengo una cuenta' : 'Crear una cuenta'} disabled={busy} onPress={switchMode} />
      <T size={12} color={c.muted} style={{ textAlign: 'center' }}>Tu contraseña no se guarda en Hobi. Tus fotos son privadas.</T>
    </PopIn>
  </Page>;
}

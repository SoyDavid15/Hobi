import { useEffect, useRef, useState } from 'react';
import { useLocalSearchParams } from 'expo-router';
import { Platform, TextInput, View, Pressable } from 'react-native';
import { Bell, Eye, EyeOff } from 'lucide-react-native';
import { Action, Brand, Button, c, ErrorMessage, Page, s, T } from '@/hobi/ui';
import { Landscape } from '@/hobi/art';
import { useHobi } from '@/hobi/store';
import { PopIn } from '@/hobi/motion';
import { HobbyChoice } from '@/hobi/hobby-choice';
import type { Hobby } from '@/hobi/daily';
import { Time } from '@/hobi/time';
import { supabase } from '@/hobi/supabase';
import { validUsername } from '@/hobi/username';

async function available(name: string) {
  const { data, error } = await supabase!.rpc('hobi_username_available', { candidate: name });
  if (error || typeof data !== 'boolean') throw new Error();
  return data;
}

export default function Account() {
  const { authenticate, confirmEmail } = useHobi();
  const [step, setStep] = useState(1);
  const [interests, select] = useState<Hobby[]>([]);
  const [hour, setHour] = useState('08:00');
  const [register, setRegister] = useState(false);
  const [name, setName] = useState('');
  const [taken, setTaken] = useState('');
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
  const valid = /^\S+@\S+\.\S+$/.test(email.trim()) && password.length >= (register ? 12 : 1) && bytes <= 72 && (!register || (validUsername(name) && taken !== name));

  function switchMode() {
    if (busy) return;
    setStep(1); setRegister(v => !v); setNotice(''); setError(''); setPassword(''); setVisible(false);
  }

  async function submit(alerts = false) {
    if (busy || !valid) return;
    if (register && step !== 1 && interests.length < 3) return;
    setBusy(true); setError(''); setNotice('');
    try {
      if (register) {
        if (!await available(name)) {
          setTaken(name); setStep(1);
          return;
        }
        if (step === 1) { setStep(2); return; }
      }
      const result = await authenticate(email.trim(), password, register ? {
        username: name, interests, hour, alerts,
      } : undefined);
      setPassword(''); setVisible(false); setStep(1);
      if (result === 'check_email') {
        setRegister(false);
        setNotice('Revisa tu correo, confirma tu cuenta y vuelve aquí para iniciar sesión.');
      }
    } catch (e) {
      setStep(1);
      // The unique constraint resolves two simultaneous signups for the same handle.
      if (register && step === 3 && await available(name).catch(() => true) === false) {
        setTaken(name);
        return;
      }
      setError(e instanceof Error && (e.message.startsWith('No se pudo iniciar sesión.') || e.message.startsWith('No se pudo crear la cuenta.'))
        ? e.message : 'No pudimos continuar. Inténtalo de nuevo.');
    } finally { setBusy(false); }
  }

  if (register && step !== 1) return <Page step key={step}>
    <View style={s.between}>
      <Action label="Volver" disabled={busy} onPress={() => setStep(step - 1)} />
      <T bold color={c.blue}>Paso {step} de 3</T>
    </View>
    <View style={{ backgroundColor: c.mist, borderRadius: 8 }}>
      <View style={{ width: step === 2 ? '66.67%' : '100%', height: 7, backgroundColor: c.teal, borderRadius: 8 }} />
    </View>
    {step === 2 ? <>
      <T accessibilityRole="header" serif size={35}>¿Con qué te gusta desconectar?</T>
      <T color={c.muted}>Elige al menos 3 pasatiempos para personalizar tus retos.</T>
      <HobbyChoice selected={interests} select={select} />
      <Button label="Continuar" disabled={interests.length < 3} onPress={() => setStep(3)} />
    </> : <>
      <View style={{ flexGrow: 1, justifyContent: 'center', gap: 20 }}>
        <View style={[s.center, { width: 74, height: 74, borderRadius: 37, backgroundColor: c.sun }]}>
          <Bell color={c.teal} size={34} />
        </View>
        <T accessibilityRole="header" serif size={37}>Tu momento del día</T>
        <T color={c.muted}>@{name} · {interests.join(' · ')}</T>
        {Platform.OS !== 'web' && <>
          <T>Te avisaremos a la hora que elijas. Podrás cambiarla desde tu perfil.</T>
          <View style={[s.card, s.between]}><T bold>Hora del reto</T><Time label="Hora del reto" value={hour} onChange={setHour} /></View>
        </>}
      </View>
      <Button label={busy ? 'Creando cuenta…' : Platform.OS === 'web' ? 'Crear mi cuenta' : 'Crear cuenta con avisos'}
        disabled={busy} onPress={() => submit(Platform.OS !== 'web')} />
      {Platform.OS !== 'web' && <Action label="Crear cuenta sin avisos" disabled={busy} onPress={() => submit(false)} />}
    </>}
  </Page>;

  return <Page key="account">
    <View style={[s.between, { marginVertical: 6 }]}>
      <Brand /><T size={13} bold color={c.blue}>{register ? 'Paso 1 de 3' : 'Tu cuenta'}</T>
    </View>
    <PopIn key={String(register)} style={{ gap: 16 }}>
      <View aria-hidden style={{ width: '100%', maxHeight: 180, aspectRatio: 360 / 231, alignSelf: 'center' }}><Landscape /></View>
      <T accessibilityRole="header" serif size={35}>{register ? 'Haz espacio para lo que amas.' : 'Qué bueno verte.'}</T>
      <T color={c.muted}>{register ? 'Crea tu cuenta y empieza con un reto al día.' : 'Inicia sesión para continuar con tus retos.'}</T>
      {register && <View style={{ gap: 6 }}>
        <T bold>Nombre de usuario</T>
        <TextInput accessibilityLabel="Nombre de usuario" autoComplete="username" style={s.field} placeholder="ej. samuel_15" placeholderTextColor={c.muted}
          value={name} onChangeText={value => { setTaken(''); setError(''); setName(value.toLowerCase().replace(/^@/, '')); }} maxLength={24} autoCapitalize="none" autoCorrect={false} editable={!busy} />
        {!!name && taken === name && <ErrorMessage message="Ese nombre de usuario ya está ocupado. Elige otro." />}
        <T color={c.muted} size={12}>Empieza con una letra. Usa de 3 a 24 caracteres (a-z, 0-9 o guion bajo). Tus amigos te encontrarán con este nombre.</T>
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
            maxLength={72} returnKeyType="go" onSubmitEditing={() => submit()} />
          <Pressable accessibilityRole="button" accessibilityLabel={visible ? 'Ocultar contraseña' : 'Mostrar contraseña'}
            style={s.circle} onPress={() => setVisible(v => !v)}>
            {visible ? <EyeOff color={c.teal} /> : <Eye color={c.teal} />}
          </Pressable>
        </View>
        {register && <T color={c.muted} size={12}>Usa una contraseña única de al menos 12 caracteres (máximo 72 bytes).</T>}
      </View>
      {!!error && <ErrorMessage message={error} />}
      {!!notice && <View style={[s.card, { backgroundColor: c.mist }]}><T accessibilityLiveRegion="polite">{notice}</T></View>}
      <Button label={busy ? (register ? 'Comprobando usuario…' : 'Conectando…') : register ? 'Elegir mis pasatiempos' : 'Iniciar sesión'} disabled={busy || !valid} onPress={() => submit()} />
      <Action label={register ? 'Ya tengo una cuenta' : 'Crear una cuenta'} disabled={busy} onPress={switchMode} />
      <T size={12} color={c.muted} style={{ textAlign: 'center' }}>Tus fotos son privadas por defecto.</T>
    </PopIn>
  </Page>;
}

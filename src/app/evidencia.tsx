import { CameraView, useCameraPermissions } from 'expo-camera';
import { router, useLocalSearchParams } from 'expo-router';
import { Camera, RefreshCw, SwitchCamera, Zap, ZapOff } from 'lucide-react-native';
import { useRef, useState } from 'react';
import { Image, Linking, Platform, Pressable, StyleSheet, View } from 'react-native';
import { PopIn } from '@/hobi/motion';
import { persistPhoto } from '@/hobi/photo';
import { useHobi } from '@/hobi/store';
import { Action, Back, Button, c, ErrorMessage, Page, s, T } from '@/hobi/ui';

export default function Capture() {
  const avatar = useLocalSearchParams().avatar === '1';
  const { update, finish, assignment, day, entry, cloud } = useHobi();
  const [startDay] = useState(day);
  const [permission, request, refresh] = useCameraPermissions();
  const camera = useRef<CameraView>(null);
  const [front, setFront] = useState(avatar);
  const [flash, setFlash] = useState(false);
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [photo, setPhoto] = useState('');
  const [error, setError] = useState('');

  async function capture() {
    if (busy || !ready || !camera.current) return;
    setBusy(true);
    try {
      const image = await camera.current.takePictureAsync({ quality: 0.7 });
      setPhoto(image.uri);
      setReady(false);
      setError('');
    } catch { setError('No pudimos tomar la foto. Vuelve a intentarlo.'); }
    finally { setBusy(false); }
  }

  async function accept() {
    if (busy || !photo) return;
    setBusy(true);
    try {
      const uri = cloud ? photo : await persistPhoto(photo);
      if (avatar) {
        if (await update({ avatar: uri })) router.replace('/perfil');
      } else if (await finish(uri)) router.replace('/completado');
    } catch { setError('No pudimos guardar la foto. Revisa el espacio disponible.'); }
    finally { setBusy(false); }
  }

  if (!avatar && (day !== startDay || !assignment || entry)) return <Page>
    <Back /><T accessibilityRole="header" serif size={30}>{entry ? 'Reto completado' : 'Revisa tu reto de hoy'}</T>
    <Button label="Ir al inicio" onPress={() => router.replace('/')} />
  </Page>;

  return <Page>
    <View style={s.between}>
      <Back />
      <View style={[s.tag, { alignSelf: 'center' }]}><T bold size={13}>{avatar ? 'Perfil' : 'Último paso'}</T></View>
    </View>
    <View style={{ gap: 6 }}>
      <T accessibilityRole="header" serif color={c.teal} size={36}>{avatar ? 'Tu foto de perfil' : 'Tu evidencia'}</T>
      <T color={c.muted}>{avatar ? 'Busca una buena luz.' : assignment?.challenge.steps[2]}</T>
    </View>
    <View style={[s.center, { width: '100%', overflow: 'hidden', borderRadius: 30, backgroundColor: c.teal },
      (photo || permission?.granted) ? { aspectRatio: 0.94 } : { minHeight: 300 }]}>
      {photo ? <PopIn variant="photo" style={StyleSheet.absoluteFill}>
        <Image accessible accessibilityLabel={avatar ? 'Vista previa de tu foto de perfil' : 'Vista previa de tu evidencia'}
          source={{ uri: photo }} style={StyleSheet.absoluteFill} />
      </PopIn> :
        permission?.granted ? <>
          <CameraView ref={camera} key={String(front)} facing={front ? 'front' : 'back'}
            flash={flash ? 'on' : 'off'} style={StyleSheet.absoluteFill}
            onCameraReady={() => { setReady(true); setError(''); }}
            onMountError={() => setError('Cámara no disponible. Revisa los permisos o cambia de cámara.')} />
          <View pointerEvents="none" style={{ position: 'absolute', top: 74, bottom: 30, left: 25, right: 25 }}>
            {[0, 90, 180, 270].map(angle => (
              <View key={angle} style={{
                position: 'absolute', width: 26, height: 26, borderTopWidth: 4, borderLeftWidth: 4,
                borderTopLeftRadius: 5, borderColor: c.paper, transform: [{ rotate: angle + 'deg' }],
                ...(angle < 180 ? { top: 0 } : { bottom: 0 }),
                ...(angle === 0 || angle === 270 ? { left: 0 } : { right: 0 }),
              }} />
            ))}
          </View>
          <View pointerEvents="none" style={[s.center, { width: 75, height: 75, borderRadius: 40, borderWidth: 2, borderColor: 'white' }]}>
            <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: c.coral }} />
          </View>
          <View style={[s.between, { position: 'absolute', top: 15, right: 16, left: 16, flexWrap: 'nowrap' }]}>
            <View style={[s.tag, { alignSelf: 'center', flexShrink: 1, backgroundColor: c.coral }]}>
              <T accessibilityLiveRegion="polite" size={12} bold>{error && !ready ? 'Cámara no disponible' : ready ?
                (front ? 'Cámara frontal en vivo' : 'Cámara trasera en vivo') : 'Abriendo cámara…'}</T>
            </View>
            {Platform.OS === 'android' && !front && <Pressable accessibilityLabel="Flash" accessibilityRole="switch"
              aria-checked={flash} disabled={busy} style={[s.circle, { backgroundColor: c.ink }]} onPress={() => setFlash(!flash)}>
              {flash ? <Zap aria-hidden color={c.sun} /> : <ZapOff aria-hidden color="white" />}
            </Pressable>}
          </View>
        </> : <View style={[s.center, { width: '100%', gap: 18, padding: 24 }]}>
          <Camera aria-hidden color={c.sun} size={50} />
          <T color={c.paper} style={{ textAlign: 'center' }}>Hobi necesita acceso a tu cámara para tomar la foto.</T>
          <View style={{ width: '100%' }}>
            <Button label="Permitir cámara" arrow={false} onPress={async () => {
              try {
                const result = await refresh();
                if (!result.granted && !result.canAskAgain && Platform.OS !== 'web') await Linking.openSettings();
                else if (!result.granted) await request();
              } catch { setError('Revisa los permisos de cámara del dispositivo.'); }
            }} />
          </View>
          {permission && !permission.granted && !permission.canAskAgain &&
            <T accessibilityRole="alert" size={13} color={c.paper}>Activa el permiso en los ajustes y vuelve a intentarlo.</T>}
        </View>}
    </View>
    {!!error && <ErrorMessage message={error} />}
    {!avatar && <View style={[s.card, { backgroundColor: c.peach }]}>
      <T size={14}>{cloud ? 'Tu evidencia se guarda en un álbum privado en la nube.' : 'Tu evidencia queda guardada en este dispositivo.'}</T>
    </View>}
    {photo ? <>
      <Button label={busy ? 'Guardando…' : avatar ? 'Guardar foto' : 'Completar reto'} disabled={busy} onPress={accept} />
      <Action label="Repetir foto" disabled={busy} onPress={() => { setError(''); setPhoto(''); }} />
    </> : permission?.granted && <View style={[s.between, { paddingHorizontal: 12 }]}>
      <Pressable accessibilityRole="button" accessibilityLabel={front ? 'Cambiar a cámara trasera' : 'Cambiar a cámara frontal'}
        style={s.circle} disabled={busy}
        onPress={() => { setError(''); setReady(false); setFront(!front); setFlash(false); }}>
        <SwitchCamera aria-hidden color={c.teal} />
      </Pressable>
      <Pressable accessibilityRole="button" accessibilityLabel={busy ? 'Tomando foto' : 'Tomar foto'} aria-busy={busy} disabled={!ready || busy} onPress={capture}
        style={[s.center, { width: 80, height: 80, borderRadius: 42, backgroundColor: c.coral, borderWidth: 5,
          borderColor: c.ink, opacity: ready && !busy ? 1 : 0.5 }]}>
        <View style={{ width: 39, height: 39, borderRadius: 22, borderWidth: 7, borderColor: c.ink }} />
      </Pressable>
      <View aria-hidden style={s.circle}>{busy && <RefreshCw color={c.blue} />}</View>
    </View>}
  </Page>;
}

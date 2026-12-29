import { useFocusEffect } from 'expo-router';
import { Check, ChevronRight, Plus, RefreshCw, UsersRound } from 'lucide-react-native';
import { useCallback, useRef, useState } from 'react';
import { ActivityIndicator, AppState, Pressable, TextInput, View } from 'react-native';
import { LoadingBall } from '@/hobi/feedback';
import { formatDay } from '@/hobi/challenge-view';
import { FriendAlbum } from '@/hobi/friend-album';
import { PrivatePhoto } from '@/hobi/private-photo';
import { useHobi } from '@/hobi/store';
import { supabase } from '@/hobi/supabase';
import { Action, Brand, Button, c, ErrorMessage, Page, s, T } from '@/hobi/ui';
import { validUsername } from '@/hobi/username';

type Contact = { username: string; status: 'friends' | 'incoming' | 'outgoing' };
type Group = { id: string; name: string; owner: string; joined: boolean };
type Friends = { contacts: Contact[]; groups: Group[] };
type Photo = { username: string; day: string; title: string; path: string };
type Album = { members: string[]; mine: string[]; photos: Photo[] };
type Change = {
  action: 'request' | 'accept' | 'remove' | 'create' | 'join' | 'leave' | 'share' | 'unshare';
  target?: string; people?: string[]; gid?: string; photo_day?: string;
};

async function social<T>(args: Change | { action: 'list' | 'album'; gid?: string }) {
  const { data, error } = await supabase!.rpc('hobi_social', args);
  if (error || !data) throw new Error();
  if (data === 'limited' || data === 'unavailable') throw new Error(data);
  return data as T;
}

function Person({ username }: { username: string }) {
  return <View style={[s.row, { flexShrink: 1 }]}>
    <View style={[s.center, { width: 39, height: 39, borderRadius: 20, backgroundColor: c.mist }]}>
      <T bold color={c.teal}>{username[0].toUpperCase()}</T>
    </View>
    <T bold>@{username}</T>
  </View>;
}

export default function FriendsScreen() {
  const { profile, entry } = useHobi();
  const [viewing, setViewing] = useState('');
  const [data, setData] = useState<Friends>();
  const [group, open] = useState<Group>();
  const [album, setAlbum] = useState<Album>();
  const [handle, setHandle] = useState('');
  const [name, setName] = useState('');
  const [selected, select] = useState<string[]>([]);
  const [creating, setCreating] = useState(false);
  const [choosing, setChoosing] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [count, setCount] = useState(5);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const running = useRef(false);
  const generation = useRef(0);
  const friends = data?.contacts.filter(c => c.status === 'friends') ?? [];
  const invites = data?.contacts.filter(c => c.status !== 'friends') ?? [];

  const refresh = useCallback(async () => {
    const version = ++generation.current;
    setError('');
    try {
      if (group) {
        const next = await social<Album>({ action: 'album', gid: group.id });
        if (generation.current === version) setAlbum(next);
      } else {
        const next = await social<Friends>({ action: 'list' });
        if (generation.current === version) setData(next);
      }
    } catch {
      if (generation.current !== version) return;
      setAlbum(undefined);
      setError(group ? 'No pudimos abrir el álbum. Comprueba tu conexión o vuelve a tus grupos.' : 'No pudimos actualizar tus amigos. Inténtalo de nuevo.');
    }
  }, [group]);

  useFocusEffect(useCallback(() => {
    void refresh();
    const listener = AppState.addEventListener('change', state => {
      if (state === 'active') void refresh();
      else { generation.current++; setAlbum(undefined); }
    });
    return () => { generation.current++; listener.remove(); setAlbum(undefined); };
  }, [refresh]));

  function show(next?: Group) {
    setAlbum(undefined); setChoosing(false); setLeaving(false); setCount(5); setError(''); open(next);
  }

  async function change(params: Change) {
    if (running.current) return;
    running.current = true;
    setBusy(true); setError('');
    try {
      await social(params);
      if (params.action === 'request') setHandle('');
      if (params.action === 'create') { setCreating(false); setName(''); select([]); }
      if (params.action === 'leave' && group) { show(); return; }
      if (params.action === 'share' || params.action === 'unshare') setChoosing(false);
      await refresh();
    } catch (e) {
      if (e instanceof Error && e.message === 'limited') setError('Has enviado muchas invitaciones. Prueba más tarde.');
      else if (params.action === 'request') setError('No pudimos enviar la solicitud. Verifica el usuario y si ya hay una solicitud.');
      else setError('No se pudo guardar el cambio. Actualiza la pantalla y vuelve a intentarlo.');
    } finally { running.current = false; setBusy(false); }
  }

  const reload = <Pressable accessibilityRole="button" accessibilityLabel="Actualizar" disabled={busy}
    onPress={refresh} style={[s.circle, { backgroundColor: c.paper }]}>
    {busy ? <ActivityIndicator color={c.teal} /> : <RefreshCw size={20} color={c.teal} />}
  </Pressable>;
  const notice = !!error && <View style={[s.card, { backgroundColor: c.peach }]}><ErrorMessage message={error} /></View>;

  if (viewing) return <FriendAlbum key={viewing} username={viewing} back={() => setViewing('')} />;

  if (group) {
    const owner = group.owner === profile.username;
    const share = (day: string, shared: boolean) => change({
      action: shared ? 'unshare' : 'share', gid: group.id, photo_day: day,
    });
    return <Page tabs key={group.id}>
      <View style={s.between}><Action label="‹ Mis grupos" disabled={busy} onPress={() => show()} />{reload}</View>
      <View style={[s.card, { backgroundColor: c.teal }]}>
        <T bold size={12} color={c.sun}>ÁLBUM DEL GRUPO</T>
        <T accessibilityRole="header" serif size={33} color={c.paper}>{group.name}</T>
        <T color={c.mist}>{album?.members.map(u => '@' + u).join('  ·  ')}</T>
      </View>
      {notice}
      {!album && !error && <LoadingBall label="Cargando el álbum…" />}
      {album && <>
        <T size={14} color={c.muted}>Elige qué fotos compartir. Las verán quienes ya están en el grupo y quienes acepten la invitación después.</T>
        {entry && !album.mine.includes(entry.day) && !choosing && <Button label="Compartir mi reto de hoy" disabled={busy}
          onPress={() => share(entry.day, false)} arrow={false} />}
        {!!profile.entries.length && <Action label={choosing ? 'Cerrar mi álbum' : 'Elegir o retirar fotos de mi álbum'}
          onPress={() => setChoosing(!choosing)} />}
        {choosing && <View style={s.card}>
          {profile.entries.slice(0, count).map(item => {
            const shared = album.mine.includes(item.day);
            return <View key={item.day} style={s.row}>
              <PrivatePhoto path={item.photo} style={{ width: 56, height: 56, borderRadius: 14 }} />
              <View style={{ flex: 1 }}>
                <T bold size={14}>{item.challenge.title}</T><T size={12}>{formatDay(item.day)}</T>
              </View>
              <Action disabled={busy} label={shared ? 'Retirar' : 'Compartir'}
                accessibilityLabel={(shared ? 'Retirar ' : 'Compartir ') + item.challenge.title}
                onPress={() => share(item.day, shared)} />
            </View>;
          })}
          {count < profile.entries.length && <Action label="Ver más" onPress={() => setCount(count + 5)} />}
        </View>}
        <T bold size={19}>Fotos recientes</T>
        {!album.photos.length && <View style={s.card}>
          <T bold>Aún no hay fotos</T><T color={c.muted}>Al terminar un reto, podrás compartir aquí tu evidencia.</T>
        </View>}
        {album.photos.map(photo => <View key={photo.path} style={s.card}>
          <View style={s.between}><Person username={photo.username} /><T size={13}>{formatDay(photo.day)}</T></View>
          <PrivatePhoto path={photo.path} accessible accessibilityLabel={photo.title} contentFit="contain"
            style={{ width: '100%', aspectRatio: 1, borderRadius: 20, backgroundColor: c.cream }} />
          <View style={s.between}><T bold>{photo.title}</T>
            {photo.username === profile.username && <Action label="Retirar foto" onPress={() => share(photo.day, true)} disabled={busy} />}
          </View>
        </View>)}
      </>}
      {leaving ? <View style={[s.card, { backgroundColor: c.peach }]}>
        <T>{owner ? 'El álbum desaparecerá para todos. Las fotos originales seguirán en cada cuenta.' : 'Perderás el acceso al álbum y se retirarán tus fotos de este grupo.'}</T>
        <View style={s.between}><Action label="Cancelar" onPress={() => setLeaving(false)} />
          <Action label="Confirmar" disabled={busy} onPress={() => change({ action: 'leave', gid: group.id })} /></View>
      </View> : <Action label={owner ? 'Eliminar grupo' : 'Salir del grupo'} onPress={() => setLeaving(true)} />}
    </Page>;
  }

  return <Page tabs key="contacts">
    <View style={s.between}><Brand />{reload}</View>
    <View style={{ gap: 4 }}>
      <T accessibilityRole="header" serif size={36}>Tus amigos</T>
      <T color={c.muted}>Pueden encontrarte como @{profile.username}</T>
    </View>
    <View style={[s.card, { backgroundColor: c.teal }]}>
      <T bold color={c.paper} size={17}>Añadir por nombre de usuario</T>
      <View style={s.row}>
        <TextInput accessibilityLabel="Nombre de usuario de tu amigo" autoCorrect={false} autoCapitalize="none"
          placeholder="@usuario" placeholderTextColor={c.muted} maxLength={25} value={handle} style={[s.field, { flex: 1 }]}
          onChangeText={v => setHandle(v.toLowerCase().trim().replace(/^@/, ''))} />
        <Pressable accessibilityRole="button" accessibilityLabel="Enviar solicitud de amistad"
          disabled={busy || !validUsername(handle) || handle === profile.username}
          style={[s.circle, { backgroundColor: validUsername(handle) && handle !== profile.username ? c.coral : c.mist }]}
          onPress={() => change({ action: 'request', target: handle })}><Plus color={c.ink} /></Pressable>
      </View>
      <T size={13} color={c.mist}>Toca + para enviar una solicitud. La otra persona debe aceptarla.</T>
    </View>
    {notice}
    {!data && !error && <LoadingBall label="Cargando tus amigos…" />}
    {invites.map(({ username, status }) => <View key={username} style={[s.card, { backgroundColor: c.peach, gap: 3 }]}>
      <Person username={username} />
      <View style={s.between}>
        {status === 'incoming' ? <Action label="Aceptar" disabled={busy} onPress={() => change({ action: 'accept', target: username })} />
          : <T size={13}>Solicitud enviada</T>}
        <Action label={status === 'incoming' ? 'Rechazar' : 'Cancelar'} disabled={busy}
          onPress={() => change({ action: 'remove', target: username })} />
      </View>
    </View>)}
    <View style={s.between}>
      <T bold size={20}>Mis grupos</T>
      {friends.length > 0 && <Action label={creating ? 'Cancelar' : '+ Crear grupo'} onPress={() => { setCreating(!creating); select([]); }} />}
    </View>
    {creating && <View style={s.card}>
      <T bold>Nombre del grupo</T>
      <TextInput value={name} accessibilityLabel="Nombre del grupo" onChangeText={setName} maxLength={40} style={s.field}
        placeholder="Domingos de fotos" placeholderTextColor={c.muted} />
      <T size={14} color={c.muted}>Invita hasta 15 amigos. Verán el álbum solo al aceptar.</T>
      {friends.map(({ username }) => {
        const checked = selected.includes(username);
        return <Pressable key={username} accessibilityRole="checkbox" aria-checked={checked}
          style={[s.between, { minHeight: 48 }]} disabled={busy || (!checked && selected.length >= 15)}
          onPress={() => select(checked ? selected.filter(v => v !== username) : [...selected, username])}>
          <Person username={username} />
          <View style={[s.center, { backgroundColor: checked ? c.teal : c.mist, width: 27, height: 27, borderRadius: 14 }]}>
            {checked && <Check size={17} color={c.paper} />}
          </View>
        </Pressable>;
      })}
      <Button label="Crear e invitar" disabled={!name.trim() || !selected.length || busy}
        onPress={() => change({ action: 'create', people: selected, target: name.trim() })} />
    </View>}
    {!creating && !!data && !data.groups.length && <View style={[s.card, s.row]}>
      <View style={[s.circle, { backgroundColor: c.sun }]}><UsersRound color={c.ink} /></View>
      <T size={14}>{friends.length ? 'Crea un grupo para compartir fotos de sus retos.' : 'Cuando tengas amigos, podrás invitarlos a un grupo privado.'}</T>
    </View>}
    {data?.groups.map(g => g.joined ? <Pressable key={g.id} accessibilityRole="button" onPress={() => show(g)}
      style={[s.card, s.row]}>
      <View style={[s.circle, { backgroundColor: c.mist }]}><UsersRound color={c.teal} /></View>
      <View style={{ flex: 1 }}><T bold size={17}>{g.name}</T><T size={13} color={c.muted}>Ver álbum · @{g.owner}</T></View>
      <ChevronRight color={c.teal} />
    </Pressable> : <View key={g.id} style={[s.card, { backgroundColor: c.peach }]}>
      <T bold>@{g.owner} te invita a {g.name}</T>
      <View style={s.between}>
        <Action label="Unirme" disabled={busy} onPress={() => change({ action: 'join', gid: g.id })} />
        <Action label="Rechazar" disabled={busy} onPress={() => change({ action: 'leave', gid: g.id })} />
      </View>
    </View>)}
    <T bold size={19}>Mis amigos · {friends.length}</T>
    {data && !friends.length && <T color={c.muted}>Aquí aparecerán tus amistades confirmadas.</T>}
    {friends.map(({ username }) => <View key={username} style={[s.card, s.between]}>
      <Person username={username} />
      <Action label="Ver fotos" accessibilityLabel={'Ver fotos de ' + username} onPress={() => setViewing(username)} />
      <Action label="Quitar" disabled={busy} accessibilityLabel={'Quitar a ' + username + ' de mis amigos'}
        onPress={() => change({ action: 'remove', target: username })} />
    </View>)}
  </Page>;
}

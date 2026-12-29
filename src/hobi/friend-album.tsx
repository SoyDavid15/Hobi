import { useFocusEffect } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { AppState, FlatList, View } from 'react-native';
import { LoadingBall } from './feedback';
import { SafeAreaView } from 'react-native-safe-area-context';
import { formatDay } from './challenge-view';
import { PrivatePhoto } from './private-photo';
import { supabase } from './supabase';
import { Action, c, s, T } from './ui';

type Photo = { day: string; title: string; path: string };

export function FriendAlbum({ username, back }: { username: string; back: () => void }) {
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [before, setBefore] = useState<string[]>([]);
  const refresh = useRef<(() => Promise<void>) | undefined>(undefined);

  useFocusEffect(useCallback(() => {
    let version = 0;
    async function load() {
      const id = ++version;
      setLoading(true); setPhotos([]); setMessage('');
      try {
        const { data, error } = await supabase!.rpc('hobi_friend_album', {
          handle: username, before_day: before.at(-1) ?? null,
        });
        if (id !== version) return;
        if (error) throw error;
        if (data === null) setMessage('Este álbum es privado o ya no está disponible.');
        else if (!data.length) setMessage(before.length ? 'No hay más fotos.' : 'Todavía no hay fotos en este álbum.');
        else setPhotos(data);
      } catch {
        if (id === version) setMessage('No pudimos cargar las fotos. Vuelve a intentarlo.');
      } finally { if (id === version) setLoading(false); }
    }
    refresh.current = load;
    void load();
    const listener = AppState.addEventListener('change', state => {
      if (state === 'active') void load();
      else { version++; setPhotos([]); }
    });
    return () => { version++; refresh.current = undefined; listener.remove(); setPhotos([]); };
  }, [username, before]));

  return <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: c.cream }}>
    <FlatList key={before.length} data={photos} keyExtractor={item => item.day}
      initialNumToRender={2} maxToRenderPerBatch={2} windowSize={3}
      contentContainerStyle={{ padding: 22, gap: 16 }}
      ListHeaderComponent={<View style={{ gap: 12 }}>
        <View style={s.between}>
          <Action label="‹ Mis amigos" onPress={back} />
          <Action label="Actualizar" disabled={loading} onPress={() => { void refresh.current?.(); }} />
        </View>
        <T accessibilityRole="header" serif size={32}>Fotos de @{username}</T>
        {loading && <LoadingBall label="Cargando el álbum…" />}
        {!!message && <T color={c.muted}>{message}</T>}
      </View>}
      renderItem={({ item }) => <View style={s.card}>
        <T bold size={18}>{item.title}</T>
        <PrivatePhoto path={item.path} accessible accessibilityLabel={item.title} contentFit="contain"
          style={{ width: '100%', aspectRatio: 1, borderRadius: 17, backgroundColor: c.cream }} />
        <T color={c.muted} size={13}>{formatDay(item.day)}, {item.day.slice(0,4)}</T>
      </View>}
      ListFooterComponent={<View style={s.between}>
        {!!before.length && <Action label="Más recientes" disabled={loading} onPress={() => setBefore(b => b.slice(0,-1))} />}
        {photos.length === 12 && <Action label="Más antiguas" onPress={() => setBefore(b => [...b, photos[11].day])} />}
      </View>}
    />
  </SafeAreaView>;
}

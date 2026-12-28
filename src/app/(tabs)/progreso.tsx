import { Image } from 'expo-image';
import { ImagePlus } from 'lucide-react-native';
import { useState } from 'react';
import { FlatList, Modal, Pressable, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { formatDay, Week } from '@/hobi/challenge-view';
import type { Entry } from '@/hobi/daily';
import { PopIn, useMotionReduced } from '@/hobi/motion';
import { useHobi } from '@/hobi/store';
import { Action, Brand, c, s, T } from '@/hobi/ui';

function Summary() {
  const { profile: { entries }, stats, entry } = useHobi();
  const minutes = entries.reduce((sum, item) => sum + item.challenge.minutes, 0);
  const duration = minutes < 60 ? minutes + ' min' : Math.floor(minutes / 60) + ' h ' + minutes % 60 + ' min';
  const days = stats.days.filter(d => d.done).length;
  return <View style={{ gap: 18, paddingBottom: 18 }}>
    <View style={s.between}>
      <Brand /><View style={[s.tag, { backgroundColor: c.teal }]}><T color={c.paper} size={13} bold>Racha · {stats.streak} {stats.streak === 1 ? 'día' : 'días'}</T></View>
    </View>
    <View style={{ gap: 7 }}>
      <T accessibilityRole="header" serif size={37} color={c.teal}>Tu progreso</T>
      <T color={c.muted}>Pequeños ratos, todos los días. Así se construye.</T>
    </View>
    <View style={[s.card, { gap: 18 }]}>
      <View style={s.between}>
        <T accessibilityRole="header" aria-level={2} bold size={16}>Esta semana</T>
        <View style={[s.tag, { backgroundColor: c.peach }]}><T size={11} bold>{stats.available ? 'Perdón disponible' : 'Perdón usado'}</T></View>
      </View>
      <Week />
      <T size={14} color={c.muted}>{days} de 7 días. {entry ? 'Hoy ya sumaste el tuyo.' : 'Todavía puedes sumar el de hoy.'}</T>
    </View>
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
      <View style={[s.card, { backgroundColor: c.teal, flexBasis: 146, flexGrow: 1, gap: 3 }]}>
        <T serif size={31} color={c.paper}>{entries.length}</T>
        <T color={c.mist} size={14}>Retos completados</T>
      </View>
      <View style={[s.card, { backgroundColor: c.sun, flexBasis: 146, flexGrow: 1, gap: 3 }]}>
        <T serif size={27}>{duration}</T>
        <T color={c.teal} size={14}>Tiempo estimado en retos</T>
      </View>
    </View>
    <T accessibilityRole="header" aria-level={2} bold size={21} color={c.teal}>Tu álbum de evidencias</T>
  </View>;
}

function entryKey(item: Entry) {
  return item.day;
}

export default function Progress() {
  const reduced = useMotionReduced();
  const { profile: { entries } } = useHobi();
  const [selected, setSelected] = useState<Entry>();

  return <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: c.cream }}>
    <FlatList
      data={entries}
      keyExtractor={entryKey}
      numColumns={3}
      initialNumToRender={4}
      maxToRenderPerBatch={4}
      windowSize={5}
      contentContainerStyle={{ paddingHorizontal: 23, paddingTop: 18, paddingBottom: 22 }}
      columnWrapperStyle={{ columnGap: '2%' }}
      ListHeaderComponent={Summary}
      ListEmptyComponent={<View style={[s.card, s.center, { paddingVertical: 32 }]}>
        <ImagePlus aria-hidden color={c.blue} size={34} />
        <T color={c.muted} style={{ textAlign: 'center' }}>Cuando completes tu primer reto, encontrarás tu foto aquí.</T>
      </View>}
      renderItem={({ item }) => <Pressable accessibilityRole="button"
        accessibilityLabel={`Ver foto de ${item.challenge.title}, ${formatDay(item.day)}, ${item.day.slice(0, 4)}`}
        onPress={() => setSelected(item)} style={{ width: '32%', aspectRatio: 1, marginBottom: 7 }}>
        <Image cachePolicy="memory" aria-hidden recyclingKey={item.day} source={{ uri: item.photo }} style={{ flex: 1, borderRadius: 20 }} />
      </Pressable>}
    />
    <Modal visible={!!selected} transparent accessibilityLabel="Evidencia del reto"
      onRequestClose={() => setSelected(undefined)} animationType={reduced ? 'none' : 'fade'}>
      {selected && <SafeAreaView accessibilityViewIsModal onAccessibilityEscape={() => setSelected(undefined)}
        style={{ flex: 1, backgroundColor: '#072F39F2' }}>
        <ScrollView contentContainerStyle={[s.center, { flexGrow: 1, padding: 24, gap: 10 }]}>
          <T accessibilityRole="header" serif size={26} color={c.paper}>{selected.challenge.title}</T>
          <T color={c.mist}>{formatDay(selected.day)}, {selected.day.slice(0, 4)}</T>
          <PopIn variant="photo" style={{ width: '100%', minHeight: 220, flexGrow: 1 }}>
            <Image cachePolicy="memory" accessible accessibilityLabel={'Evidencia de ' + selected.challenge.title}
              contentFit="contain" source={{ uri: selected.photo }} style={{ flex: 1 }} />
          </PopIn>
        </ScrollView>
        <Action label="Cerrar" accessibilityLabel="Cerrar foto" light onPress={() => setSelected(undefined)} />
      </SafeAreaView>}
    </Modal>
  </SafeAreaView>;
}

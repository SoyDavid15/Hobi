import { Image, type ImageProps } from 'expo-image';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import { supabase } from './supabase';

// Authenticated Storage downloads enforce current membership, even for a previously seen path.
export function PrivatePhoto({ path, ...props }: Omit<ImageProps, 'source'> & { path: string }) {
  const [result, setResult] = useState<{ path: string; uri: string }>();
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    let active = true;
    const reader = new FileReader();
    const failed = () => { if (active) setResult({ path, uri: '' }); };
    async function download() {
      const { data, error } = await supabase!.storage.from('hobi-photos').download(path);
      if (!active) return;
      if (error || !data || data.size > 5242880) return failed();
      reader.onerror = failed;
      reader.onload = () => {
        if (active && typeof reader.result === 'string') setResult({ path, uri: reader.result });
      };
      reader.readAsDataURL(data);
    }
    void download().catch(failed);
    return () => { active = false; if (reader.readyState === 1) reader.abort(); };
  }, [path, retry]);
  if (result?.path !== path || !result.uri) return <View style={[props.style, { backgroundColor: '#C9E2E0', justifyContent: 'center', alignItems: 'center' }]}>
    {result?.path === path ? <Pressable accessibilityLabel="Volver a cargar foto" onPress={() => {
      setResult(undefined); setRetry(i => i + 1);
    }}><Text style={{ color: '#0E4A56', padding: 6 }}>↻</Text></Pressable> : <ActivityIndicator color="#0E4A56" />}
  </View>;
  return <Image {...props} cachePolicy="none" source={{ uri: result.uri }} onError={() => setResult({ path, uri: '' })} />;
}

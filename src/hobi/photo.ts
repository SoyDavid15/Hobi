import { File, Paths } from 'expo-file-system';

export async function persistPhoto(uri: string) {
  const saved = new File(Paths.document, 'hobi-' + Date.now() + '.jpg');
  await new File(uri).copy(saved);
  return saved.uri;
}

import { Platform } from 'react-native';
import type { Profile } from './store';

export async function schedule({ alerts, hour, reminder }: Pick<Profile, 'alerts' | 'hour' | 'reminder'>) {
  if (Platform.OS !== 'android') return;
  const notifications = await import('expo-notifications');
  if (alerts) {
    await notifications.setNotificationChannelAsync('retos', {
      name: 'Retos de Hobi', importance: notifications.AndroidImportance.DEFAULT,
    });
    if (!(await notifications.requestPermissionsAsync()).granted) {
      throw new Error('Activa las notificaciones de Hobi en los ajustes de Android.');
    }
  }
  for (const [id, time, body] of [
    ['reto', hour, 'Tu reto de hoy te espera.'],
    ['racha', reminder, '¿Ya hiciste tu reto de hoy? Revisa tu racha.'],
  ]) {
    await notifications.cancelScheduledNotificationAsync(id);
    if (!alerts || (hour === reminder && id === 'racha')) continue;
    const [hours, minute] = time.split(':').map(Number);
    await notifications.scheduleNotificationAsync({
      identifier: id, content: { title: 'Hobi', body },
      trigger: { type: notifications.SchedulableTriggerInputTypes.DAILY, hour: hours, minute, channelId: 'retos' },
    });
  }
}

import { Platform } from 'react-native';
import { useEffect } from 'react';
import { router } from 'expo-router';
import type { Profile } from './store';
import { alertPlan } from './alert-plan';

type Settings = Pick<Profile, 'alerts' | 'hour' | 'reminder'>;
const isHobi = (id: string) => id.startsWith('hobi-') || id === 'reto' || id === 'racha';

// Serialize preference changes and sign-out so a stale job cannot restore old reminders.
let queue = Promise.resolve();
export function schedule(settings: Settings, completed = false) {
  const task = queue.then(() => apply(settings, completed));
  queue = task.catch(() => {});
  return task;
}

export function cancelAlerts() {
  return schedule({ alerts: false, hour: '', reminder: '' });
}

async function apply({ alerts, hour, reminder }: Settings, completed: boolean) {
  if (Platform.OS === 'web') return;
  const notifications = await import('expo-notifications');
  const pending = await notifications.getAllScheduledNotificationsAsync();
  await Promise.all(pending.filter(n => isHobi(n.identifier)).map(n => notifications.cancelScheduledNotificationAsync(n.identifier)));
  if (!alerts) return;
  if (Platform.OS === 'android') await notifications.setNotificationChannelAsync('retos', {
    name: 'Retos de Hobi', importance: notifications.AndroidImportance.DEFAULT,
  });
  if (!(await notifications.requestPermissionsAsync()).granted) throw new Error('Permission required');
  for (const { identifier, date, reminder: later } of alertPlan(new Date(), hour, reminder, completed)) {
    await notifications.scheduleNotificationAsync({
      identifier,
      content: {
        title: later ? 'Un rato para ti' : 'Nuevo reto del día',
        body: later ? 'Si aún no lo has hecho, hoy todavía puedes sumar a tu racha.' : 'Abre Hobi y descubre tu reto de hoy.',
      },
      trigger: { type: notifications.SchedulableTriggerInputTypes.DATE, date, channelId: 'retos' },
    });
  }
}

export function useAlertNavigation(ready: boolean) {
  useEffect(() => {
    if (Platform.OS === 'web') return;
    let active = true;
    let remove: (() => void) | undefined;
    void import('expo-notifications').then(n => {
      if (!active) return;
      n.setNotificationHandler({ handleNotification: async () => ({
        shouldShowBanner: true, shouldShowList: true, shouldPlaySound: true, shouldSetBadge: false,
      }) });
      if (!ready) return;
      const open = (event: import('expo-notifications').NotificationResponse | null) => {
        if (event && active && isHobi(event.notification.request.identifier)) {
          n.clearLastNotificationResponse();
          router.navigate('/retos');
        }
      };
      const listener = n.addNotificationResponseReceivedListener(open);
      remove = () => listener.remove();
      open(n.getLastNotificationResponse());
    }).catch(() => {});
    return () => { active = false; remove?.(); };
  }, [ready]);
}

import { Platform } from 'react-native';
import Constants from 'expo-constants';
import { formatUSD } from '../lib/format';

type NotificationsModule = typeof import('expo-notifications');

let notificationsModule: NotificationsModule | null | undefined;
let handlerConfigured = false;

function isExpoGo(): boolean {
  return Constants.appOwnership === 'expo';
}

function notificationsUnavailable(): boolean {
  return Platform.OS === 'web' || isExpoGo();
}

/**
 * Lazy-load expo-notifications only outside Expo Go.
 * Top-level import crashes Expo Go SDK 53+ (push token auto-registration).
 */
async function getNotifications(): Promise<NotificationsModule | null> {
  if (notificationsUnavailable()) return null;

  if (notificationsModule === undefined) {
    try {
      notificationsModule = await import('expo-notifications');
      if (!handlerConfigured) {
        notificationsModule.setNotificationHandler({
          handleNotification: async () => ({
            shouldShowBanner: true,
            shouldShowList: true,
            shouldPlaySound: true,
            shouldSetBadge: false,
          }),
        });
        handlerConfigured = true;
      }
    } catch (e) {
      console.log('expo-notifications unavailable:', e);
      notificationsModule = null;
    }
  }

  return notificationsModule;
}

export async function setupNotifications(): Promise<void> {
  if (notificationsUnavailable()) {
    if (isExpoGo()) {
      console.log('Running in Expo Go — push notifications skipped');
    }
    return;
  }

  try {
    const Notifications = await getNotifications();
    if (!Notifications) return;
    const { status } = await Notifications.requestPermissionsAsync();
    if (status !== 'granted') {
      console.log('Notification permission not granted');
    }
  } catch (e) {
    console.log('Notification setup skipped:', e);
  }
}

export async function sendLocalNotification(
  title: string,
  body: string
): Promise<void> {
  if (notificationsUnavailable()) return;

  try {
    const Notifications = await getNotifications();
    if (!Notifications) return;

    await Notifications.scheduleNotificationAsync({
      content: { title, body, sound: true },
      trigger: null,
    });
  } catch (e) {
    console.log('Local notification skipped:', e);
  }
}

export async function sendPriceDropNotification(
  productName: string,
  newPrice: number,
  zScore: number
): Promise<void> {
  await sendLocalNotification(
    '📉 Significant Price Drop!',
    `${productName} is now ${formatUSD(newPrice)} (z=${zScore.toFixed(2)})`
  );
}

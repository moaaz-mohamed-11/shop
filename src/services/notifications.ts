import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import Constants from 'expo-constants';
import { supabase } from '@lib/supabase';
import { safeNavigate } from '@navigation/navigationRef';

let handlerConfigured = false;

export function configureNotificationHandler() {
  if (handlerConfigured) return;
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowAlert: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
      shouldShowBanner: true,
      shouldShowList: true,
    }),
  });
  handlerConfigured = true;
}

async function ensureAndroidChannel() {
  if (Platform.OS !== 'android') return;
  await Notifications.setNotificationChannelAsync('default', {
    name: 'Default',
    importance: Notifications.AndroidImportance.DEFAULT,
    vibrationPattern: [0, 250, 250, 250],
    lightColor: '#6750A4',
  });
}

export async function requestPushPermission(): Promise<boolean> {
  const { status: existing } = await Notifications.getPermissionsAsync();
  if (existing === 'granted') return true;
  const { status } = await Notifications.requestPermissionsAsync();
  return status === 'granted';
}

function getProjectId(): string | undefined {
  return (
    Constants.expoConfig?.extra?.eas?.projectId ??
    (Constants as any)?.easConfig?.projectId ??
    undefined
  );
}

export async function getExpoPushToken(): Promise<string | null> {
  if (!Device.isDevice) {
    console.warn('[notifications] Push tokens require a physical device.');
    return null;
  }
  await ensureAndroidChannel();
  const granted = await requestPushPermission();
  if (!granted) return null;

  const projectId = getProjectId();
  if (!projectId) {
    console.warn(
      '[notifications] Missing EAS projectId. Run `npx eas init` and add { extra: { eas: { projectId: "..." } } } to app.json.',
    );
    return null;
  }

  try {
    const { data } = await Notifications.getExpoPushTokenAsync({ projectId });
    return data;
  } catch (e) {
    console.warn('[notifications] getExpoPushTokenAsync failed:', e);
    return null;
  }
}

export async function savePushTokenForUser(userId: string, token: string): Promise<void> {
  const { error } = await supabase
    .from('profiles')
    .update({ push_token: token })
    .eq('id', userId);
  if (error) throw error;
}

export async function clearPushTokenForUser(userId: string): Promise<void> {
  const { error } = await supabase
    .from('profiles')
    .update({ push_token: null })
    .eq('id', userId);
  if (error) throw error;
}

export async function sendLocalTestNotification() {
  await Notifications.scheduleNotificationAsync({
    content: {
      title: 'Test notification',
      body: 'Push notifications are wired up correctly. 🎉',
      data: { test: true },
    },
    trigger: null,
  });
}

/**
 * Subscribes to notification responses (taps). Returns an unsubscribe fn.
 * Routes by `data.orderId` (Feature 13) or `data.productId` if present.
 */
export function subscribeToNotificationTaps() {
  const sub = Notifications.addNotificationResponseReceivedListener((response) => {
    const data = response.notification.request.content.data as Record<string, unknown> | undefined;
    if (!data) return;
    if (typeof data.orderId === 'string') {
      safeNavigate('OrderDetail', { orderId: data.orderId });
      return;
    }
    if (typeof data.productId === 'string') {
      safeNavigate('ProductDetail', { productId: data.productId });
    }
  });
  return () => sub.remove();
}

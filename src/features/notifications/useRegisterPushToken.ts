import { useEffect, useRef } from 'react';
import { useAppSelector } from '@store/hooks';
import {
  configureNotificationHandler,
  getExpoPushToken,
  savePushTokenForUser,
  subscribeToNotificationTaps,
} from '@services/notifications';

/**
 * Once per session per signed-in user, request permission, fetch the Expo push
 * token, and persist it on the user's profile row. Also subscribes to tap
 * responses so notifications can deep-link into the app.
 */
export function useRegisterPushToken() {
  const userId = useAppSelector((s) => s.auth.user?.id ?? null);
  const registeredFor = useRef<string | null>(null);

  useEffect(() => {
    configureNotificationHandler();
    const unsubscribe = subscribeToNotificationTaps();
    return unsubscribe;
  }, []);

  useEffect(() => {
    if (!userId || registeredFor.current === userId) return;
    let cancelled = false;
    (async () => {
      const token = await getExpoPushToken();
      if (cancelled || !token) return;
      try {
        await savePushTokenForUser(userId, token);
        registeredFor.current = userId;
      } catch (e) {
        console.warn('[notifications] failed to save push token:', e);
      }
    })();
    return () => { cancelled = true; };
  }, [userId]);
}

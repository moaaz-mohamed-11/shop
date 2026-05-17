import React, { useEffect, useState } from 'react';
import { View, StyleSheet, Alert } from 'react-native';
import { Text, Button, List, Snackbar, useTheme } from 'react-native-paper';
import * as Notifications from 'expo-notifications';
import { useNavigation, type CompositeNavigationProp } from '@react-navigation/native';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useAppDispatch, useAppSelector } from '@store/hooks';
import { signOutLocal } from '@features/auth/authSlice';
import { signOut, friendlyAuthError } from '@features/auth/authService';
import type { MainTabsParamList, RootStackParamList } from '@navigation/types';
import { useTranslation } from '@i18n/useTranslation';
import {
  clearPushTokenForUser,
  getExpoPushToken,
  requestPushPermission,
  savePushTokenForUser,
  sendLocalTestNotification,
} from '@services/notifications';

type Nav = CompositeNavigationProp<
  BottomTabNavigationProp<MainTabsParamList, 'Profile'>,
  NativeStackNavigationProp<RootStackParamList>
>;

export default function ProfileScreen() {
  const theme = useTheme();
  const { t } = useTranslation();
  const navigation = useNavigation<Nav>();
  const user = useAppSelector((s) => s.auth.user);
  const dispatch = useAppDispatch();

  const [pushGranted, setPushGranted] = useState<boolean | null>(null);
  const [snack, setSnack] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    Notifications.getPermissionsAsync().then(({ status }) => setPushGranted(status === 'granted'));
  }, []);

  const onSignOut = async () => {
    try {
      await signOut();
    } catch (e) {
      Alert.alert(t('common.error_generic'), friendlyAuthError(e as Error));
    }
    dispatch(signOutLocal());
  };

  const onEnablePush = async () => {
    if (!user) return;
    setBusy(true);
    const granted = await requestPushPermission();
    setPushGranted(granted);
    if (!granted) {
      setBusy(false);
      setSnack(t('account.push_permission_denied'));
      return;
    }
    const token = await getExpoPushToken();
    if (token) {
      try {
        await savePushTokenForUser(user.id, token);
        setSnack(t('account.push_notifications_enabled'));
      } catch (e) {
        setSnack(t('account.push_save_token_failed', { message: (e as Error).message }));
      }
    } else {
      setSnack(t('account.push_no_token'));
    }
    setBusy(false);
  };

  const onDisablePush = async () => {
    if (!user) return;
    setBusy(true);
    try {
      await clearPushTokenForUser(user.id);
      setSnack(t('account.push_notifications_disabled'));
    } catch (e) {
      setSnack(t('account.push_disable_failed', { message: (e as Error).message }));
    }
    setBusy(false);
  };

  const onTest = async () => {
    if (pushGranted === false) {
      setSnack(t('account.push_grant_first'));
      return;
    }
    await sendLocalTestNotification();
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <Text variant="headlineSmall">{user?.email ?? t('account.guest')}</Text>

      <List.Section>
        <List.Subheader>{t('account.section_account')}</List.Subheader>
        <List.Item
          title={t('account.order_history')}
          left={(p) => <List.Icon {...p} icon="history" />}
          onPress={() => navigation.navigate('OrderHistory')}
        />
        <List.Item
          title={t('account.wishlist')}
          left={(p) => <List.Icon {...p} icon="heart" />}
          onPress={() => navigation.navigate('Wishlist')}
        />
        <List.Item
          title={t('account.saved_addresses')}
          left={(p) => <List.Icon {...p} icon="map-marker-multiple" />}
          onPress={() => navigation.navigate('Addresses')}
        />
        <List.Item
          title={t('account.find_a_store')}
          description={t('account.find_a_store_desc')}
          left={(p) => <List.Icon {...p} icon="map-marker" />}
          onPress={() => navigation.navigate('StoreLocator')}
        />
        <List.Item
          title={t('account.settings')}
          left={(p) => <List.Icon {...p} icon="cog" />}
          onPress={() => navigation.navigate('Settings')}
        />

        <List.Subheader>{t('account.section_notifications')}</List.Subheader>
        <List.Item
          title={pushGranted ? t('account.push_enabled_title') : t('account.push_off_title')}
          description={pushGranted ? t('account.push_enabled_desc') : t('account.push_off_desc')}
          left={(p) => <List.Icon {...p} icon={pushGranted ? 'bell-ring' : 'bell-off'} />}
        />
      </List.Section>

      <View style={styles.actions}>
        {pushGranted ? (
          <Button mode="outlined" icon="bell-off" onPress={onDisablePush} disabled={busy}>
            {t('account.disable_push')}
          </Button>
        ) : (
          <Button mode="contained-tonal" icon="bell-plus" onPress={onEnablePush} disabled={busy} loading={busy}>
            {t('account.enable_push')}
          </Button>
        )}
        <Button mode="text" icon="bell" onPress={onTest}>{t('account.send_test_notification')}</Button>
      </View>

      <Button mode="outlined" icon="logout" onPress={onSignOut} style={{ marginTop: 24 }}>
        {t('account.sign_out')}
      </Button>

      <Snackbar visible={!!snack} onDismiss={() => setSnack(null)} duration={3000}>
        {snack ?? ''}
      </Snackbar>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  actions: { gap: 8 },
});

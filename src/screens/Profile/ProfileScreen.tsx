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
      Alert.alert('Error', friendlyAuthError(e as Error));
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
      setSnack('Permission denied. Enable push in system settings.');
      return;
    }
    const token = await getExpoPushToken();
    if (token) {
      try {
        await savePushTokenForUser(user.id, token);
        setSnack('Push notifications enabled.');
      } catch (e) {
        setSnack(`Failed to save token: ${(e as Error).message}`);
      }
    } else {
      setSnack('Could not obtain a push token. Check the EAS projectId in app.json.');
    }
    setBusy(false);
  };

  const onDisablePush = async () => {
    if (!user) return;
    setBusy(true);
    try {
      await clearPushTokenForUser(user.id);
      setSnack('Push notifications disabled.');
    } catch (e) {
      setSnack(`Failed: ${(e as Error).message}`);
    }
    setBusy(false);
  };

  const onTest = async () => {
    if (pushGranted === false) {
      setSnack('Grant notification permission first.');
      return;
    }
    await sendLocalTestNotification();
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <Text variant="headlineSmall">{user?.email ?? 'Guest'}</Text>

      <List.Section>
        <List.Subheader>Account</List.Subheader>
        <List.Item
          title="Order history"
          left={(p) => <List.Icon {...p} icon="history" />}
          onPress={() => navigation.navigate('OrderHistory')}
        />
        <List.Item
          title="Wishlist"
          left={(p) => <List.Icon {...p} icon="heart" />}
          onPress={() => navigation.navigate('Wishlist')}
        />
        <List.Item
          title="Saved addresses"
          left={(p) => <List.Icon {...p} icon="map-marker-multiple" />}
          onPress={() => navigation.navigate('Addresses')}
        />
        <List.Item
          title="Find a store"
          description="Map of nearby physical stores"
          left={(p) => <List.Icon {...p} icon="map-marker" />}
          onPress={() => navigation.navigate('StoreLocator')}
        />
        <List.Item
          title="Settings"
          left={(p) => <List.Icon {...p} icon="cog" />}
          onPress={() => navigation.navigate('Settings')}
        />

        <List.Subheader>Notifications</List.Subheader>
        <List.Item
          title={pushGranted ? 'Push notifications: enabled' : 'Push notifications: off'}
          description={pushGranted ? 'You will receive order updates and alerts.' : 'Enable to get order updates.'}
          left={(p) => <List.Icon {...p} icon={pushGranted ? 'bell-ring' : 'bell-off'} />}
        />
      </List.Section>

      <View style={styles.actions}>
        {pushGranted ? (
          <Button mode="outlined" icon="bell-off" onPress={onDisablePush} disabled={busy}>
            Disable push
          </Button>
        ) : (
          <Button mode="contained-tonal" icon="bell-plus" onPress={onEnablePush} disabled={busy} loading={busy}>
            Enable push
          </Button>
        )}
        <Button mode="text" icon="bell" onPress={onTest}>Send test notification</Button>
      </View>

      <Button mode="outlined" icon="logout" onPress={onSignOut} style={{ marginTop: 24 }}>
        Sign out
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

import React, { useEffect } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useAppDispatch, useAppSelector } from '@store/hooks';
import { setSession, setStatus } from '@features/auth/authSlice';
import { useRegisterPushToken } from '@features/notifications/useRegisterPushToken';
import { supabase } from '@lib/supabase';
import AuthStack from './AuthStack';
import MainTabs from './MainTabs';
import ProductDetailScreen from '@screens/Products/ProductDetailScreen';
import ScannerScreen from '@screens/Scanner/ScannerScreen';
import StoreLocatorScreen from '@screens/Stores/StoreLocatorScreen';
import CheckoutScreen from '@screens/Checkout/CheckoutScreen';
import OrderConfirmationScreen from '@screens/Checkout/OrderConfirmationScreen';
import OrderHistoryScreen from '@screens/Orders/OrderHistoryScreen';
import OrderDetailScreen from '@screens/Orders/OrderDetailScreen';
import WishlistScreen from '@screens/Wishlist/WishlistScreen';
import SettingsScreen from '@screens/Settings/SettingsScreen';
import AddressesScreen from '@screens/Addresses/AddressesScreen';
import { useWishlistSync } from '@features/wishlist/useWishlistSync';
import { useLocaleAutoDetect } from '@features/locale/useLocaleAutoDetect';
import { useTranslation } from '@i18n/useTranslation';
import type { RootStackParamList } from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function RootNavigator() {
  const dispatch = useAppDispatch();
  const status = useAppSelector((s) => s.auth.status);
  const { t } = useTranslation();

  useRegisterPushToken();
  useWishlistSync();
  useLocaleAutoDetect();

  useEffect(() => {
    dispatch(setStatus('loading'));
    supabase.auth.getSession().then(({ data }) => {
      dispatch(setSession(data.session));
    });

    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      dispatch(setSession(session));
    });

    return () => {
      sub.subscription.unsubscribe();
    };
  }, [dispatch]);

  if (status === 'idle' || status === 'loading') {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  const isAuthed = status === 'authenticated';

  return (
    <Stack.Navigator>
      {isAuthed ? (
        <>
          <Stack.Screen name="Main" component={MainTabs} options={{ headerShown: false }} />
          <Stack.Screen
            name="ProductDetail"
            component={ProductDetailScreen}
            options={{ title: t('nav.title_product') }}
          />
          <Stack.Screen
            name="Scanner"
            component={ScannerScreen}
            options={{ title: t('nav.title_scanner'), presentation: 'fullScreenModal', headerShown: false }}
          />
          <Stack.Screen
            name="StoreLocator"
            component={StoreLocatorScreen}
            options={{ title: t('nav.title_store_locator') }}
          />
          <Stack.Screen
            name="Checkout"
            component={CheckoutScreen}
            options={{ title: t('nav.title_checkout') }}
          />
          <Stack.Screen
            name="OrderConfirmation"
            component={OrderConfirmationScreen}
            options={{ title: t('nav.title_order_confirmation'), headerBackVisible: false, gestureEnabled: false }}
          />
          <Stack.Screen
            name="OrderHistory"
            component={OrderHistoryScreen}
            options={{ title: t('nav.title_order_history') }}
          />
          <Stack.Screen
            name="OrderDetail"
            component={OrderDetailScreen}
            options={{ title: t('nav.title_order_detail') }}
          />
          <Stack.Screen
            name="Wishlist"
            component={WishlistScreen}
            options={{ title: t('nav.title_wishlist') }}
          />
          <Stack.Screen
            name="Settings"
            component={SettingsScreen}
            options={{ title: t('nav.title_settings') }}
          />
          <Stack.Screen
            name="Addresses"
            component={AddressesScreen}
            options={{ title: t('nav.title_addresses') }}
          />
        </>
      ) : (
        <Stack.Screen name="Auth" component={AuthStack} options={{ headerShown: false }} />
      )}
    </Stack.Navigator>
  );
}

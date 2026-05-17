import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Icon } from 'react-native-paper';
import HomeScreen from '@screens/Main/HomeScreen';
import ProductsScreen from '@screens/Products/ProductsScreen';
import CartScreen from '@screens/Cart/CartScreen';
import ProfileScreen from '@screens/Profile/ProfileScreen';
import { useAppSelector } from '@store/hooks';
import { selectCartCount } from '@features/cart/cartSlice';
import { useTranslation } from '@i18n/useTranslation';
import type { MainTabsParamList } from './types';

const Tabs = createBottomTabNavigator<MainTabsParamList>();

export default function MainTabs() {
  const cartCount = useAppSelector((s) => selectCartCount(s.cart.items));
  const { t } = useTranslation();

  return (
    <Tabs.Navigator
      screenOptions={({ route }) => ({
        headerShown: true,
        tabBarIcon: ({ color, size }) => {
          const map: Record<keyof MainTabsParamList, string> = {
            Home: 'home',
            Products: 'shopping',
            Cart: 'cart',
            Profile: 'account',
          };
          return <Icon source={map[route.name]} size={size} color={color} />;
        },
      })}
    >
      <Tabs.Screen name="Home" component={HomeScreen} options={{ title: t('nav.tab_home') }} />
      <Tabs.Screen name="Products" component={ProductsScreen} options={{ title: t('nav.tab_products') }} />
      <Tabs.Screen
        name="Cart"
        component={CartScreen}
        options={{
          title: t('nav.tab_cart'),
          tabBarBadge: cartCount > 0 ? (cartCount > 99 ? '99+' : cartCount) : undefined,
        }}
      />
      <Tabs.Screen name="Profile" component={ProfileScreen} options={{ title: t('nav.tab_profile') }} />
    </Tabs.Navigator>
  );
}

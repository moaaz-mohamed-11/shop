import * as Linking from 'expo-linking';
import type { LinkingOptions } from '@react-navigation/native';
import type { RootStackParamList } from './types';

export const linking: LinkingOptions<RootStackParamList> = {
  prefixes: [Linking.createURL('/'), 'https://expo-shop.app', 'expo-shop://'],
  config: {
    screens: {
      Auth: {
        screens: {
          Login: 'login',
          Register: 'register',
          ForgotPassword: 'forgot-password',
        },
      },
      Main: {
        screens: {
          Home: 'home',
          Products: 'products',
          Cart: 'cart',
          Profile: 'profile',
        },
      },
      ProductDetail: 'product/:productId',
      Checkout: 'checkout',
      OrderConfirmation: 'order-confirmation/:orderId',
      OrderHistory: 'orders',
      OrderDetail: 'order/:orderId',
      Wishlist: 'wishlist',
      Addresses: 'addresses',
      StoreLocator: 'stores',
      Scanner: 'scan',
      Settings: 'settings',
    },
  },
};

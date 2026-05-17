import React, { useEffect, useMemo, useRef, useState } from 'react';
import { View, StyleSheet, Linking, Platform } from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE, type Region } from 'react-native-maps';
import { ActivityIndicator, Button, Card, IconButton, Text, useTheme } from 'react-native-paper';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useStores } from '@features/stores/useStores';
import { useUserLocation } from '@hooks/useUserLocation';
import { useTranslation } from '@i18n/useTranslation';
import type { Store } from '@/types/store';
import type { RootStackParamList } from '@navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'StoreLocator'>;

const FALLBACK_REGION: Region = {
  latitude: 30.0444,
  longitude: 31.2357,
  latitudeDelta: 0.4,
  longitudeDelta: 0.4,
};

export default function StoreLocatorScreen({ navigation }: Props) {
  const theme = useTheme();
  const { t } = useTranslation();
  const mapRef = useRef<MapView>(null);
  const { items: stores, loading: storesLoading, error: storesError } = useStores();
  const { coords, status: locStatus } = useUserLocation();
  const [selected, setSelected] = useState<Store | null>(null);

  const initialRegion = useMemo<Region>(() => {
    if (coords) {
      return { latitude: coords.latitude, longitude: coords.longitude, latitudeDelta: 0.1, longitudeDelta: 0.1 };
    }
    if (stores.length > 0) {
      return { latitude: stores[0].lat, longitude: stores[0].lng, latitudeDelta: 0.4, longitudeDelta: 0.4 };
    }
    return FALLBACK_REGION;
  }, [coords, stores]);

  // Recenter to user once we have a fix.
  useEffect(() => {
    if (coords && mapRef.current) {
      mapRef.current.animateToRegion(
        { latitude: coords.latitude, longitude: coords.longitude, latitudeDelta: 0.1, longitudeDelta: 0.1 },
        500,
      );
    }
  }, [coords]);

  const focusStore = (store: Store) => {
    setSelected(store);
    mapRef.current?.animateToRegion(
      { latitude: store.lat, longitude: store.lng, latitudeDelta: 0.05, longitudeDelta: 0.05 },
      400,
    );
  };

  const openDirections = (store: Store) => {
    const url = Platform.select({
      ios: `http://maps.apple.com/?daddr=${store.lat},${store.lng}&q=${encodeURIComponent(store.name)}`,
      default: `https://www.google.com/maps/dir/?api=1&destination=${store.lat},${store.lng}`,
    });
    if (url) Linking.openURL(url);
  };

  if (storesLoading) {
    return (
      <View style={[styles.center, { backgroundColor: theme.colors.background }]}>
        <ActivityIndicator size="large" />
      </View>
    );
  }
  if (storesError) {
    return (
      <View style={[styles.center, { backgroundColor: theme.colors.background, padding: 24 }]}>
        <Text style={{ color: theme.colors.error, marginBottom: 12 }}>{storesError}</Text>
        <Button onPress={() => navigation.goBack()}>{t('common.go_back')}</Button>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <MapView
        ref={mapRef}
        provider={Platform.OS === 'android' ? PROVIDER_GOOGLE : undefined}
        style={StyleSheet.absoluteFill}
        initialRegion={initialRegion}
        showsUserLocation={locStatus === 'granted'}
        showsMyLocationButton={false}
        onPress={() => setSelected(null)}
      >
        {stores.map((s) => (
          <Marker
            key={s.id}
            coordinate={{ latitude: s.lat, longitude: s.lng }}
            title={s.name}
            description={s.address}
            onPress={() => focusStore(s)}
          />
        ))}
      </MapView>

      {coords && (
        <IconButton
          icon="crosshairs-gps"
          mode="contained"
          size={22}
          onPress={() =>
            mapRef.current?.animateToRegion(
              { latitude: coords.latitude, longitude: coords.longitude, latitudeDelta: 0.1, longitudeDelta: 0.1 },
              400,
            )
          }
          style={styles.recenter}
        />
      )}

      {selected && (
        <Card style={styles.sheet} mode="elevated">
          <Card.Title
            title={selected.name}
            subtitle={[selected.city, selected.country].filter(Boolean).join(', ')}
            right={(p) => <IconButton {...p} icon="close" onPress={() => setSelected(null)} />}
          />
          <Card.Content>
            <Text variant="bodyMedium">{selected.address}</Text>
            {selected.hours && <Text variant="bodySmall" style={styles.line}>{t('misc.store_hours', { hours: selected.hours })}</Text>}
            {selected.phone && <Text variant="bodySmall" style={styles.line}>{t('misc.store_phone', { phone: selected.phone })}</Text>}
          </Card.Content>
          <Card.Actions>
            {selected.phone && <Button icon="phone" onPress={() => Linking.openURL(`tel:${selected.phone}`)}>{t('misc.store_call')}</Button>}
            <Button icon="directions" mode="contained" onPress={() => openDirections(selected)}>{t('misc.store_directions')}</Button>
          </Card.Actions>
        </Card>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  recenter: { position: 'absolute', right: 12, top: 12 },
  sheet: { position: 'absolute', left: 12, right: 12, bottom: 16 },
  line: { marginTop: 4, opacity: 0.85 },
});

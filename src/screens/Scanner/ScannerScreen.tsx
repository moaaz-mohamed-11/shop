import React, { useCallback, useRef, useState } from 'react';
import { View, StyleSheet, Linking, Platform } from 'react-native';
import { ActivityIndicator, Button, Snackbar, Text, useTheme } from 'react-native-paper';
import { CameraView, useCameraPermissions, type BarcodeScanningResult } from 'expo-camera';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { haptics } from '@utils/haptics';
import { findProductByBarcode } from '@features/products/productsService';
import { useTranslation } from '@i18n/useTranslation';
import type { RootStackParamList } from '@navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'Scanner'>;

const SUPPORTED_TYPES = ['ean13', 'ean8', 'upc_a', 'upc_e', 'qr', 'code128', 'code39'] as const;

export default function ScannerScreen({ navigation }: Props) {
  const theme = useTheme();
  const { t } = useTranslation();
  const [permission, requestPermission] = useCameraPermissions();
  const [busy, setBusy] = useState(false);
  const [snack, setSnack] = useState<string | null>(null);
  const lockRef = useRef(false);

  const onScanned = useCallback(
    async (result: BarcodeScanningResult) => {
      if (lockRef.current) return;
      lockRef.current = true;
      setBusy(true);

      try {
        haptics.medium();
        const product = await findProductByBarcode(result.data);
        if (product) {
          navigation.replace('ProductDetail', { productId: product.id });
        } else {
          setSnack(t('misc.scanner_no_product_match', { code: result.data }));
          // Allow another scan after a short pause.
          setTimeout(() => { lockRef.current = false; setBusy(false); }, 1200);
          return;
        }
      } catch (e) {
        setSnack((e as Error).message);
        setTimeout(() => { lockRef.current = false; setBusy(false); }, 1200);
      }
    },
    [navigation, t],
  );

  if (!permission) {
    return (
      <View style={[styles.center, { backgroundColor: theme.colors.background }]}>
        <ActivityIndicator />
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <View style={[styles.center, { backgroundColor: theme.colors.background, padding: 24 }]}>
        <Text variant="titleMedium" style={{ textAlign: 'center', marginBottom: 8 }}>
          {t('misc.scanner_permission_title')}
        </Text>
        <Text variant="bodyMedium" style={{ textAlign: 'center', opacity: 0.75, marginBottom: 24 }}>
          {t('misc.scanner_permission_body')}
        </Text>
        <Button mode="contained" icon="camera" onPress={requestPermission}>{t('misc.scanner_grant_access')}</Button>
        {!permission.canAskAgain && (
          <Button onPress={() => Linking.openSettings()} style={{ marginTop: 8 }}>{t('misc.scanner_open_settings')}</Button>
        )}
        <Button onPress={() => navigation.goBack()} style={{ marginTop: 8 }}>{t('common.cancel')}</Button>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <CameraView
        style={StyleSheet.absoluteFill}
        facing="back"
        barcodeScannerSettings={{ barcodeTypes: [...SUPPORTED_TYPES] }}
        onBarcodeScanned={busy ? undefined : onScanned}
      />

      {/* Reticle overlay */}
      <View style={styles.overlay} pointerEvents="none">
        <View style={[styles.reticle, { borderColor: theme.colors.primary }]} />
        <Text variant="bodyMedium" style={styles.hint}>
          {t('misc.scanner_align_hint')}
        </Text>
      </View>

      {busy && (
        <View style={styles.busy} pointerEvents="none">
          <ActivityIndicator size="large" color="#fff" />
          <Text style={{ color: '#fff', marginTop: 8 }}>{t('misc.scanner_looking_up')}</Text>
        </View>
      )}

      <View style={styles.bottomBar}>
        <Button mode="contained-tonal" icon={Platform.OS === 'ios' ? 'close' : 'arrow-left'} onPress={() => navigation.goBack()}>
          {t('common.close')}
        </Button>
      </View>

      <Snackbar visible={!!snack} onDismiss={() => setSnack(null)} duration={2500}>
        {snack ?? ''}
      </Snackbar>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: 'black' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  overlay: { ...StyleSheet.absoluteFillObject, alignItems: 'center', justifyContent: 'center' },
  reticle: {
    width: '70%',
    aspectRatio: 1.4,
    borderWidth: 2,
    borderRadius: 12,
    backgroundColor: 'transparent',
  },
  hint: { color: '#fff', marginTop: 16, textShadowColor: 'rgba(0,0,0,0.6)', textShadowRadius: 4 },
  busy: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  bottomBar: { position: 'absolute', bottom: 32, left: 0, right: 0, alignItems: 'center' },
});

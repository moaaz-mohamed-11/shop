import React, { useState } from 'react';
import { ScrollView, View, StyleSheet, Alert, RefreshControl } from 'react-native';
import { ActivityIndicator, Button, Card, Chip, Dialog, IconButton, Portal, Snackbar, Text, useTheme } from 'react-native-paper';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useAddresses } from '@features/addresses/useAddresses';
import { AddressForm } from '@features/addresses/AddressForm';
import { createAddress, deleteAddress, setDefaultAddress, updateAddress } from '@features/addresses/addressesService';
import type { AddressInput, SavedAddress } from '@/types/address';
import type { RootStackParamList } from '@navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'Addresses'>;

export default function AddressesScreen({ navigation }: Props) {
  const theme = useTheme();
  const { items, loading, error, refresh } = useAddresses();
  const [editing, setEditing] = useState<SavedAddress | null>(null);
  const [creating, setCreating] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [snack, setSnack] = useState<string | null>(null);

  const onCreate = async (input: AddressInput) => {
    setSubmitting(true);
    try {
      await createAddress(input);
      await refresh();
      setCreating(false);
      setSnack('Address saved.');
    } catch (e) {
      setSnack((e as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  const onUpdate = async (input: AddressInput) => {
    if (!editing) return;
    setSubmitting(true);
    try {
      await updateAddress(editing.id, input);
      await refresh();
      setEditing(null);
      setSnack('Address updated.');
    } catch (e) {
      setSnack((e as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  const onDelete = (a: SavedAddress) => {
    Alert.alert('Delete address', `Remove "${a.label ?? a.line1}"?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteAddress(a.id);
            await refresh();
            setSnack('Address removed.');
          } catch (e) {
            setSnack((e as Error).message);
          }
        },
      },
    ]);
  };

  const onSetDefault = async (a: SavedAddress) => {
    try {
      await setDefaultAddress(a.id);
      await refresh();
    } catch (e) {
      setSnack((e as Error).message);
    }
  };

  if (loading) {
    return (
      <View style={[styles.center, { backgroundColor: theme.colors.background }]}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <ScrollView
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={refresh} />}
      >
        {error && <Text style={{ color: theme.colors.error, marginBottom: 12 }}>{error}</Text>}

        {items.length === 0 && !creating && (
          <Text variant="bodyLarge" style={{ opacity: 0.7, textAlign: 'center', marginVertical: 24 }}>
            You haven't saved any addresses yet.
          </Text>
        )}

        {items.map((a) => (
          <Card key={a.id} mode="outlined" style={styles.card}>
            <Card.Title
              title={a.label ?? a.name}
              subtitle={a.label ? a.name : undefined}
              right={(p) => (
                <View style={{ flexDirection: 'row' }}>
                  <IconButton {...p} icon="pencil" onPress={() => setEditing(a)} />
                  <IconButton {...p} icon="delete-outline" onPress={() => onDelete(a)} />
                </View>
              )}
            />
            <Card.Content>
              <Text variant="bodyMedium">{a.line1}{a.line2 ? `, ${a.line2}` : ''}</Text>
              <Text variant="bodyMedium">
                {[a.city, a.region, a.postal_code].filter(Boolean).join(', ')}
              </Text>
              <Text variant="bodyMedium">{a.country}</Text>
              {a.phone && <Text variant="bodySmall" style={{ marginTop: 4, opacity: 0.7 }}>{a.phone}</Text>}
              <View style={styles.cardFooter}>
                {a.is_default ? (
                  <Chip icon="star" compact>Default</Chip>
                ) : (
                  <Button compact onPress={() => onSetDefault(a)}>Set as default</Button>
                )}
              </View>
            </Card.Content>
          </Card>
        ))}

        <Button mode="contained-tonal" icon="plus" onPress={() => setCreating(true)} style={{ marginTop: 12 }}>
          Add new address
        </Button>
      </ScrollView>

      <Portal>
        <Dialog visible={creating} onDismiss={() => setCreating(false)} style={styles.dialog}>
          <Dialog.Title>New address</Dialog.Title>
          <Dialog.ScrollArea style={styles.scrollArea}>
            <ScrollView contentContainerStyle={{ paddingVertical: 8 }}>
              <AddressForm submitting={submitting} onSubmit={onCreate} onCancel={() => setCreating(false)} submitLabel="Save" />
            </ScrollView>
          </Dialog.ScrollArea>
        </Dialog>

        <Dialog visible={!!editing} onDismiss={() => setEditing(null)} style={styles.dialog}>
          <Dialog.Title>Edit address</Dialog.Title>
          <Dialog.ScrollArea style={styles.scrollArea}>
            <ScrollView contentContainerStyle={{ paddingVertical: 8 }}>
              {editing && (
                <AddressForm initial={editing} submitting={submitting} onSubmit={onUpdate} onCancel={() => setEditing(null)} submitLabel="Update" />
              )}
            </ScrollView>
          </Dialog.ScrollArea>
        </Dialog>
      </Portal>

      <Snackbar visible={!!snack} onDismiss={() => setSnack(null)} duration={2500}>{snack ?? ''}</Snackbar>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  list: { padding: 12, paddingBottom: 32 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  card: { marginBottom: 8 },
  cardFooter: { flexDirection: 'row', alignItems: 'center', marginTop: 8 },
  dialog: { maxHeight: '85%' },
  scrollArea: { paddingHorizontal: 16 },
});

import React, { useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { Button, Checkbox, HelperText, TextInput, Text } from 'react-native-paper';
import { useTranslation } from '@i18n/useTranslation';
import type { AddressInput, SavedAddress } from '@/types/address';

interface Props {
  initial?: SavedAddress | null;
  submitting?: boolean;
  submitLabel?: string;
  onSubmit: (input: AddressInput) => void;
  onCancel?: () => void;
}

export function AddressForm({ initial, submitting, submitLabel, onSubmit, onCancel }: Props) {
  const { t } = useTranslation();
  const [label, setLabel] = useState(initial?.label ?? '');
  const [name, setName] = useState(initial?.name ?? '');
  const [line1, setLine1] = useState(initial?.line1 ?? '');
  const [line2, setLine2] = useState(initial?.line2 ?? '');
  const [city, setCity] = useState(initial?.city ?? '');
  const [region, setRegion] = useState(initial?.region ?? '');
  const [postal, setPostal] = useState(initial?.postal_code ?? '');
  const [country, setCountry] = useState(initial?.country ?? '');
  const [phone, setPhone] = useState(initial?.phone ?? '');
  const [isDefault, setIsDefault] = useState(initial?.is_default ?? false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const submit = () => {
    const e: Record<string, string> = {};
    const required = t('checkout.validation_required');
    if (!name.trim()) e.name = required;
    if (!line1.trim()) e.line1 = required;
    if (!city.trim()) e.city = required;
    if (!postal.trim()) e.postal = required;
    if (!country.trim()) e.country = required;
    setErrors(e);
    if (Object.keys(e).length > 0) return;
    onSubmit({
      label: label.trim() || undefined,
      name: name.trim(),
      line1: line1.trim(),
      line2: line2.trim() || undefined,
      city: city.trim(),
      region: region.trim() || undefined,
      postal_code: postal.trim(),
      country: country.trim(),
      phone: phone.trim() || undefined,
      is_default: isDefault,
    });
  };

  return (
    <View>
      <TextInput label={t('checkout.field_label')} mode="outlined" value={label} onChangeText={setLabel} style={styles.input} />

      <TextInput label={t('checkout.field_full_name')} mode="outlined" value={name} onChangeText={setName} error={!!errors.name} style={styles.input} />
      <HelperText type="error" visible={!!errors.name}>{errors.name ?? ''}</HelperText>

      <TextInput label={t('checkout.field_address_line1')} mode="outlined" value={line1} onChangeText={setLine1} error={!!errors.line1} style={styles.input} />
      <HelperText type="error" visible={!!errors.line1}>{errors.line1 ?? ''}</HelperText>

      <TextInput label={t('checkout.field_address_line2')} mode="outlined" value={line2} onChangeText={setLine2} style={styles.input} />

      <View style={styles.row}>
        <View style={styles.col}>
          <TextInput label={t('checkout.field_city')} mode="outlined" value={city} onChangeText={setCity} error={!!errors.city} />
          <HelperText type="error" visible={!!errors.city}>{errors.city ?? ''}</HelperText>
        </View>
        <View style={styles.col}>
          <TextInput label={t('checkout.field_region')} mode="outlined" value={region} onChangeText={setRegion} />
          <HelperText type="error" visible={false}> </HelperText>
        </View>
      </View>

      <View style={styles.row}>
        <View style={styles.col}>
          <TextInput label={t('checkout.field_postal_code')} mode="outlined" value={postal} onChangeText={setPostal} error={!!errors.postal} />
          <HelperText type="error" visible={!!errors.postal}>{errors.postal ?? ''}</HelperText>
        </View>
        <View style={styles.col}>
          <TextInput label={t('checkout.field_country')} mode="outlined" value={country} onChangeText={setCountry} error={!!errors.country} />
          <HelperText type="error" visible={!!errors.country}>{errors.country ?? ''}</HelperText>
        </View>
      </View>

      <TextInput label={t('checkout.field_phone')} mode="outlined" value={phone} onChangeText={setPhone} keyboardType="phone-pad" style={styles.input} />

      <View style={styles.checkboxRow}>
        <Checkbox.Android status={isDefault ? 'checked' : 'unchecked'} onPress={() => setIsDefault(!isDefault)} />
        <Text variant="bodyMedium" onPress={() => setIsDefault(!isDefault)}>{t('checkout.make_default')}</Text>
      </View>

      <View style={styles.buttons}>
        {onCancel && <Button onPress={onCancel}>{t('common.cancel')}</Button>}
        <Button mode="contained" onPress={submit} loading={submitting} disabled={submitting}>
          {submitLabel ?? t('checkout.save_address')}
        </Button>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  input: { marginTop: 4 },
  row: { flexDirection: 'row', gap: 8, marginTop: 4 },
  col: { flex: 1 },
  checkboxRow: { flexDirection: 'row', alignItems: 'center', marginTop: 8 },
  buttons: { flexDirection: 'row', justifyContent: 'flex-end', gap: 8, marginTop: 12 },
});

import React from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import { Chip } from 'react-native-paper';
import type { Category } from '@/types/product';

interface Props {
  categories: Category[];
  selectedId: string | null;
  onSelect: (id: string | null) => void;
}

export function CategoryChips({ categories, selectedId, onSelect }: Props) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.row}
    >
      <Chip
        mode={selectedId === null ? 'flat' : 'outlined'}
        selected={selectedId === null}
        onPress={() => onSelect(null)}
        style={styles.chip}
      >
        All
      </Chip>
      {categories.map((c) => (
        <Chip
          key={c.id}
          mode={selectedId === c.id ? 'flat' : 'outlined'}
          selected={selectedId === c.id}
          onPress={() => onSelect(c.id)}
          icon={c.icon ?? undefined}
          style={styles.chip}
        >
          {c.name}
        </Chip>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  row: { paddingHorizontal: 8, paddingVertical: 8, gap: 8 },
  chip: { marginRight: 4 },
});

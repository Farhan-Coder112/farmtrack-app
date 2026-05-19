import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useColors } from '@/hooks/useColors';
import type { InventoryItem } from '@/types';

interface InventoryCardProps {
  item: InventoryItem;
}

export function InventoryCard({ item }: InventoryCardProps) {
  const colors = useColors();
  const isLowStock = item.quantity <= item.lowStockThreshold;
  const stockColor = isLowStock ? colors.warning : colors.success;
  const pct = Math.min((item.quantity / (item.lowStockThreshold * 2)) * 100, 100);

  return (
    <View style={[styles.card, { backgroundColor: colors.card, borderRadius: colors.radius }]}>
      <View style={styles.header}>
        <Text style={[styles.name, { color: colors.text }]}>{item.name}</Text>
        <View style={[styles.badge, { backgroundColor: stockColor + '20' }]}>
          <Text style={[styles.badgeText, { color: stockColor }]}>
            {isLowStock ? 'Low Stock' : 'In Stock'}
          </Text>
        </View>
      </View>
      <View style={styles.meta}>
        <View style={styles.metaItem}>
          <Text style={[styles.qty, { color: colors.text }]}>{item.quantity}</Text>
          <Text style={[styles.unit, { color: colors.textSecondary }]}>{item.unit}</Text>
        </View>
        <View style={styles.metaItem}>
          <Feather name="tag" size={11} color={colors.mutedForeground} />
          <Text style={[styles.category, { color: colors.textSecondary }]}>{item.category}</Text>
        </View>
        <View style={styles.metaItem}>
          <Feather name="dollar-sign" size={11} color={colors.mutedForeground} />
          <Text style={[styles.cost, { color: colors.textSecondary }]}>${item.cost}/{item.unit}</Text>
        </View>
      </View>
      <View style={[styles.progressBg, { backgroundColor: colors.muted }]}>
        <View style={[styles.progressFill, { backgroundColor: stockColor, width: `${pct}%` as any }]} />
      </View>
      <Text style={[styles.threshold, { color: colors.mutedForeground }]}>
        Min: {item.lowStockThreshold} {item.unit}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: 14,
    marginBottom: 10,
    gap: 8,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  name: {
    fontSize: 15,
    fontWeight: '600',
    flex: 1,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 20,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '600',
  },
  meta: {
    flexDirection: 'row',
    gap: 14,
    flexWrap: 'wrap',
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  qty: {
    fontSize: 18,
    fontWeight: '700',
  },
  unit: {
    fontSize: 12,
  },
  category: {
    fontSize: 12,
  },
  cost: {
    fontSize: 12,
  },
  progressBg: {
    height: 4,
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 2,
  },
  threshold: {
    fontSize: 11,
  },
});

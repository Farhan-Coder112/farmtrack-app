import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useColors } from '@/hooks/useColors';
import type { Sale } from '@/types';

interface SaleCardProps {
  sale: Sale;
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export function SaleCard({ sale }: SaleCardProps) {
  const colors = useColors();

  return (
    <View style={[styles.card, { backgroundColor: colors.card, borderRadius: colors.radius }]}>
      <View style={[styles.amountBadge, { backgroundColor: colors.primary + '20' }]}>
        <Text style={[styles.amount, { color: colors.primary }]}>₹{sale.amount.toLocaleString('en-IN')}</Text>
      </View>
      <View style={styles.info}>
        <Text style={[styles.customer, { color: colors.text }]}>{sale.customerName}</Text>
        <View style={styles.row}>
          <Feather name="package" size={11} color={colors.mutedForeground} />
          <Text style={[styles.crop, { color: colors.textSecondary }]}>{sale.cropName} · {sale.quantity}</Text>
        </View>
        <View style={styles.row}>
          <Feather name="calendar" size={11} color={colors.mutedForeground} />
          <Text style={[styles.date, { color: colors.mutedForeground }]}>{formatDate(sale.date)}</Text>
        </View>
      </View>
      <Feather name="trending-up" size={18} color={colors.primary} />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    marginBottom: 10,
    gap: 12,
  },
  amountBadge: {
    minWidth: 70,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  amount: {
    fontSize: 15,
    fontWeight: '700',
  },
  info: {
    flex: 1,
    gap: 4,
  },
  customer: {
    fontSize: 14,
    fontWeight: '600',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  crop: {
    fontSize: 12,
  },
  date: {
    fontSize: 11,
  },
});

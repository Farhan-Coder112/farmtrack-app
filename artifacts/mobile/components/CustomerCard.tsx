import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useColors } from '@/hooks/useColors';
import type { Customer } from '@/types';

interface CustomerCardProps {
  customer: Customer;
  onDelete?: (id: string) => void;
}

export function CustomerCard({ customer, onDelete }: CustomerCardProps) {
  const colors = useColors();
  const initials = customer.name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();

  return (
    <View style={[styles.card, { backgroundColor: colors.card, borderRadius: colors.radius }]}>
      <View style={[styles.avatar, { backgroundColor: colors.primary + '25' }]}>
        <Text style={[styles.initials, { color: colors.primary }]}>{initials}</Text>
      </View>
      <View style={styles.info}>
        <Text style={[styles.name, { color: colors.text }]}>{customer.name}</Text>
        <View style={styles.row}>
          <Feather name="phone" size={11} color={colors.mutedForeground} />
          <Text style={[styles.phone, { color: colors.textSecondary }]}>{customer.phone}</Text>
        </View>
        <View style={styles.stats}>
          <View style={styles.statItem}>
            <Text style={[styles.statValue, { color: colors.primary }]}>₹{customer.totalSpending.toLocaleString('en-IN')}</Text>
            <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>Total Spent</Text>
          </View>
          <View style={[styles.divider, { backgroundColor: colors.border }]} />
          <View style={styles.statItem}>
            <Text style={[styles.statValue, { color: colors.text }]}>{customer.purchases}</Text>
            <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>Purchases</Text>
          </View>
        </View>
      </View>
      {onDelete ? (
        <TouchableOpacity onPress={() => onDelete(customer.id)} style={styles.deleteBtn} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
          <Feather name="trash-2" size={16} color={colors.destructive} />
        </TouchableOpacity>
      ) : null}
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
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  initials: {
    fontSize: 16,
    fontWeight: '700',
  },
  info: {
    flex: 1,
    gap: 5,
  },
  name: {
    fontSize: 15,
    fontWeight: '600',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  phone: {
    fontSize: 12,
  },
  stats: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 2,
  },
  statItem: {
    alignItems: 'flex-start',
  },
  statValue: {
    fontSize: 13,
    fontWeight: '700',
  },
  statLabel: {
    fontSize: 10,
  },
  divider: {
    width: 1,
    height: 24,
  },
  deleteBtn: {
    padding: 4,
  },
});

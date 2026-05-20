import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useColors } from '@/hooks/useColors';
import type { Expense } from '@/types';

interface ExpenseCardProps {
  expense: Expense;
  onDelete?: (id: string) => void;
}

const CATEGORY_COLORS: Record<string, string> = {
  Chemicals: '#8B5CF6',
  Seeds: '#10B981',
  Fuel: '#F59E0B',
  Labor: '#3B82F6',
  Equipment: '#EC4899',
  Feed: '#6366F1',
};

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export function ExpenseCard({ expense, onDelete }: ExpenseCardProps) {
  const colors = useColors();
  const catColor = CATEGORY_COLORS[expense.category] ?? colors.primary;

  return (
    <View style={[styles.card, { backgroundColor: colors.card, borderRadius: colors.radius }]}>
      <View style={[styles.iconWrap, { backgroundColor: catColor + '20' }]}>
        <Feather name="dollar-sign" size={18} color={catColor} />
      </View>
      <View style={styles.info}>
        <Text style={[styles.title, { color: colors.text }]}>{expense.title}</Text>
        <View style={styles.row}>
          <View style={[styles.badge, { backgroundColor: catColor + '20' }]}>
            <Text style={[styles.category, { color: catColor }]}>{expense.category}</Text>
          </View>
          <Text style={[styles.date, { color: colors.mutedForeground }]}>{formatDate(expense.date)}</Text>
        </View>
      </View>
      <Text style={[styles.amount, { color: colors.destructive }]}>-₹{expense.amount.toLocaleString('en-IN')}</Text>
      {onDelete ? (
        <TouchableOpacity onPress={() => onDelete(expense.id)} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
          <Feather name="trash-2" size={15} color={colors.mutedForeground} />
        </TouchableOpacity>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 13,
    marginBottom: 10,
    gap: 11,
  },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  info: {
    flex: 1,
    gap: 5,
  },
  title: {
    fontSize: 14,
    fontWeight: '600',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  badge: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 20,
  },
  category: {
    fontSize: 10,
    fontWeight: '600',
  },
  date: {
    fontSize: 11,
  },
  amount: {
    fontSize: 15,
    fontWeight: '700',
  },
});

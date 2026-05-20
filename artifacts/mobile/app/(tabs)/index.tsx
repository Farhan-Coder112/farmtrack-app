import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Platform,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatCard } from '@/components/StatCard';
import { ExpenseCard } from '@/components/ExpenseCard';
import { EmptyState } from '@/components/EmptyState';
import { useAuth } from '@/contexts/AuthContext';
import { useColors } from '@/hooks/useColors';
import {
  getDashboardStats,
  getExpenses,
  getInventory,
} from '@/services/dataService';
import type { DashboardStats, Expense, InventoryItem } from '@/types';

function todayString(): string {
  return new Date().toLocaleDateString('en-US', {
    weekday: 'long', month: 'long', day: 'numeric',
  });
}

function greet(): string {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 18) return 'Good afternoon';
  return 'Good evening';
}

export default function DashboardScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();

  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [recentExpenses, setRecentExpenses] = useState<Expense[]>([]);
  const [lowStock, setLowStock] = useState<InventoryItem[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    const [s, expenses, inventory] = await Promise.all([
      getDashboardStats(),
      getExpenses(),
      getInventory(),
    ]);
    setStats(s);
    setRecentExpenses(expenses.slice(0, 4));
    setLowStock(inventory.filter(i => i.quantity <= i.lowStockThreshold));
  }, []);

  useEffect(() => { load(); }, [load]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  }, [load]);

  const isWeb = Platform.OS === 'web';
  const topPad = isWeb ? 67 : insets.top;

  const statCards = stats ? [
    { icon: <Feather name="wind" size={18} color={colors.primary} />, value: String(stats.growingCrops), label: 'Growing Crops', color: colors.primary },
    { icon: <Feather name="check-circle" size={18} color="#3B82F6" />, value: String(stats.completedCrops), label: 'Completed Crops', color: '#3B82F6' },
    { icon: <Feather name="package" size={18} color="#8B5CF6" />, value: String(stats.inventoryItems), label: 'Inventory Items', color: '#8B5CF6' },
    { icon: <Feather name="dollar-sign" size={18} color="#EF4444" />, value: `₹${stats.monthlyExpenses.toLocaleString('en-IN')}`, label: 'Monthly Expenses', color: '#EF4444' },
    { icon: <Feather name="users" size={18} color="#F59E0B" />, value: String(stats.customers), label: 'Customers', color: '#F59E0B' },
    { icon: <Feather name="trending-up" size={18} color="#10B981" />, value: `₹${stats.totalSales.toLocaleString('en-IN')}`, label: 'Total Sales', color: '#10B981' },
  ] : [];

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={[styles.content, { paddingTop: topPad + 16, paddingBottom: isWeb ? 34 : insets.bottom + 16 }]}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={[styles.greeting, { color: colors.textSecondary }]}>{greet()}, {user?.name?.split(' ')[0] ?? 'Farmer'}</Text>
          <Text style={[styles.farmName, { color: colors.text }]}>{user?.farmName ?? 'My Farm'} Overview</Text>
          <View style={styles.dateRow}>
            <Feather name="calendar" size={12} color={colors.mutedForeground} />
            <Text style={[styles.date, { color: colors.mutedForeground }]}>{todayString()}</Text>
          </View>
        </View>
        <View style={[styles.avatarWrap, { backgroundColor: colors.primary + '20' }]}>
          <Feather name="feather" size={22} color={colors.primary} />
        </View>
      </View>

      {/* Stats */}
      {!stats ? (
        <View style={styles.loadingWrap}>
          <ActivityIndicator color={colors.primary} />
        </View>
      ) : (
        <View style={styles.statsGrid}>
          {statCards.map((card, i) => (
            <View key={i} style={styles.statCell}>
              <StatCard
                icon={card.icon}
                value={card.value}
                label={card.label}
                accentColor={card.color}
                index={i}
              />
            </View>
          ))}
        </View>
      )}

      {/* Recent Expenses */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Recent Expenses</Text>
          <View style={[styles.sectionBadge, { backgroundColor: colors.destructive + '20' }]}>
            <Feather name="trending-down" size={12} color={colors.destructive} />
          </View>
        </View>
        {recentExpenses.length === 0 ? (
          <EmptyState icon="dollar-sign" title="No expenses yet" />
        ) : (
          recentExpenses.map(exp => (
            <ExpenseCard key={exp.id} expense={exp} />
          ))
        )}
      </View>

      {/* Low Stock Alerts */}
      {lowStock.length > 0 && (
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Low Stock Alerts</Text>
            <View style={[styles.sectionBadge, { backgroundColor: colors.warning + '20' }]}>
              <Text style={[styles.badgeCount, { color: colors.warning }]}>{lowStock.length}</Text>
            </View>
          </View>
          {lowStock.map(item => (
            <View key={item.id} style={[styles.alertCard, { backgroundColor: colors.card, borderRadius: colors.radius, borderLeftColor: colors.warning }]}>
              <Feather name="alert-triangle" size={16} color={colors.warning} />
              <View style={styles.alertInfo}>
                <Text style={[styles.alertName, { color: colors.text }]}>{item.name}</Text>
                <Text style={[styles.alertStock, { color: colors.warning }]}>
                  {item.quantity} {item.unit} left · Min {item.lowStockThreshold}
                </Text>
              </View>
            </View>
          ))}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { paddingHorizontal: 16, gap: 20 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  greeting: { fontSize: 13, fontWeight: '500', marginBottom: 2 },
  farmName: { fontSize: 22, fontWeight: '800', letterSpacing: -0.3 },
  dateRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4 },
  date: { fontSize: 12 },
  avatarWrap: {
    width: 46,
    height: 46,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingWrap: { alignItems: 'center', paddingVertical: 40 },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  statCell: { width: '48%' },
  section: { gap: 10 },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  sectionTitle: { fontSize: 17, fontWeight: '700' },
  sectionBadge: {
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeCount: { fontSize: 12, fontWeight: '700' },
  alertCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderLeftWidth: 3,
    marginBottom: 8,
    gap: 10,
  },
  alertInfo: { flex: 1 },
  alertName: { fontSize: 14, fontWeight: '600' },
  alertStock: { fontSize: 12, marginTop: 1 },
});

import React, { useCallback, useEffect, useState } from 'react';
import {
  FlatList,
  Platform,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { EmptyState } from '@/components/EmptyState';
import { useColors } from '@/hooks/useColors';
import { getCompletedCrops } from '@/services/dataService';
import type { CompletedCrop } from '@/types';

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric' });
}

export default function CompletedCropsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const isWeb = Platform.OS === 'web';

  const [items, setItems] = useState<CompletedCrop[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const data = await getCompletedCrops();
      setItems(data);
      setError(null);
    } catch (e: any) {
      setError(e?.message ?? 'Failed to load completed crops');
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  }, [load]);

  const totalProfit = items.reduce((s, i) => s + i.profit, 0);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {error ? (
        <View style={[styles.errorBar, { backgroundColor: '#EF444420', borderColor: '#EF4444' }]}>
          <Feather name="alert-circle" size={14} color="#EF4444" />
          <Text style={[styles.errorText, { color: '#EF4444' }]}>{error}</Text>
        </View>
      ) : null}
      {items.length > 0 && (
        <View style={[styles.summaryBar, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
          <Text style={[styles.summaryText, { color: colors.textSecondary }]}>
            {items.length} harvests · Total profit:{' '}
            <Text style={{ color: colors.primary, fontWeight: '700' }}>₹{totalProfit.toLocaleString('en-IN')}</Text>
          </Text>
        </View>
      )}

      <FlatList
        data={items}
        keyExtractor={item => item.id}
        renderItem={({ item }) => (
          <View style={[styles.card, { backgroundColor: colors.card, borderRadius: colors.radius }]}>
            <View style={[styles.iconWrap, { backgroundColor: '#8B5CF620' }]}>
              <Feather name="check-circle" size={16} color="#8B5CF6" />
            </View>
            <View style={styles.info}>
              <View style={styles.row}>
                <Text style={[styles.name, { color: colors.text }]}>{item.cropName}</Text>
                <View style={[styles.completedTag, { backgroundColor: '#8B5CF620' }]}>
                  <Text style={[styles.completedText, { color: '#8B5CF6' }]}>Completed</Text>
                </View>
              </View>
              <View style={styles.meta}>
                <Feather name="calendar" size={11} color={colors.mutedForeground} />
                <Text style={[styles.metaText, { color: colors.textSecondary }]}>{formatDate(item.harvestDate)}</Text>
                {item.quantityHarvested && item.quantityHarvested !== 'N/A' ? (
                  <>
                    <Feather name="package" size={11} color={colors.mutedForeground} />
                    <Text style={[styles.metaText, { color: colors.textSecondary }]}>{item.quantityHarvested}</Text>
                  </>
                ) : null}
              </View>
              <Text style={[styles.profit, { color: colors.primary }]}>+₹{item.profit.toLocaleString('en-IN')} profit</Text>
            </View>
          </View>
        )}
        contentContainerStyle={[styles.list, { paddingBottom: isWeb ? 34 : insets.bottom + 16 }]}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
        ListEmptyComponent={
          <EmptyState
            icon="check-circle"
            title="No completed crops"
            subtitle="Set a crop's status to Completed to see it here"
          />
        }
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  errorBar: { flexDirection: 'row', alignItems: 'center', gap: 8, margin: 12, padding: 12, borderWidth: 1, borderRadius: 10 },
  errorText: { fontSize: 13, flex: 1 },
  summaryBar: { paddingHorizontal: 16, paddingVertical: 10, borderBottomWidth: 1 },
  summaryText: { fontSize: 13 },
  list: { paddingHorizontal: 16, paddingTop: 12 },
  card: { flexDirection: 'row', alignItems: 'flex-start', padding: 14, marginBottom: 10, gap: 12 },
  iconWrap: { width: 40, height: 40, borderRadius: 10, alignItems: 'center', justifyContent: 'center', marginTop: 2 },
  info: { flex: 1, gap: 5 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  name: { fontSize: 15, fontWeight: '600' },
  completedTag: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 20 },
  completedText: { fontSize: 11, fontWeight: '600' },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap' },
  metaText: { fontSize: 12 },
  profit: { fontSize: 14, fontWeight: '700' },
});

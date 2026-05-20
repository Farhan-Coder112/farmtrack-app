import React, { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  FlatList,
  Modal,
  Platform,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { EmptyState } from '@/components/EmptyState';
import { useColors } from '@/hooks/useColors';
import { addCompletedCrop, getCompletedCrops } from '@/services/dataService';
import type { CompletedCrop } from '@/types';

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export default function CompletedCropsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const isWeb = Platform.OS === 'web';

  const [items, setItems] = useState<CompletedCrop[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [newCropName, setNewCropName] = useState('');
  const [newQty, setNewQty] = useState('');
  const [newProfit, setNewProfit] = useState('');
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setItems(await getCompletedCrops());
  }, []);

  useEffect(() => { load(); }, [load]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  }, [load]);

  async function handleAdd() {
    if (!newCropName.trim()) { Alert.alert('Error', 'Crop name required'); return; }
    const profit = parseFloat(newProfit);
    if (isNaN(profit)) { Alert.alert('Error', 'Enter a valid profit amount'); return; }
    setSaving(true);
    await addCompletedCrop({
      cropName: newCropName.trim(),
      quantityHarvested: newQty.trim() || 'N/A',
      profit,
      harvestDate: new Date().toISOString(),
    });
    setSaving(false);
    setModalVisible(false);
    setNewCropName(''); setNewQty(''); setNewProfit('');
    await load();
  }

  const totalProfit = items.reduce((s, i) => s + i.profit, 0);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {items.length > 0 && (
        <View style={[styles.summaryBar, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
          <Text style={[styles.summaryText, { color: colors.textSecondary }]}>
            {items.length} harvests · Total profit: <Text style={{ color: colors.primary, fontWeight: '700' }}>₹{totalProfit.toLocaleString('en-IN')}</Text>
          </Text>
        </View>
      )}

      <FlatList
        data={items}
        keyExtractor={item => item.id}
        renderItem={({ item }) => (
          <View style={[styles.card, { backgroundColor: colors.card, borderRadius: colors.radius }]}>
            <View style={[styles.badge, { backgroundColor: '#3B82F620' }]}>
              <Feather name="check-circle" size={16} color="#3B82F6" />
            </View>
            <View style={styles.info}>
              <View style={styles.row}>
                <Text style={[styles.name, { color: colors.text }]}>{item.cropName}</Text>
                <View style={[styles.completedTag, { backgroundColor: '#3B82F620' }]}>
                  <Text style={[styles.completedText, { color: '#3B82F6' }]}>Harvested</Text>
                </View>
              </View>
              <View style={styles.meta}>
                <Feather name="calendar" size={11} color={colors.mutedForeground} />
                <Text style={[styles.metaText, { color: colors.textSecondary }]}>{formatDate(item.harvestDate)}</Text>
                <Feather name="package" size={11} color={colors.mutedForeground} />
                <Text style={[styles.metaText, { color: colors.textSecondary }]}>{item.quantityHarvested}</Text>
              </View>
              <Text style={[styles.profit, { color: colors.primary }]}>+₹{item.profit.toLocaleString('en-IN')} profit</Text>
            </View>
          </View>
        )}
        contentContainerStyle={[styles.list, { paddingBottom: isWeb ? 34 : insets.bottom + 16 }]}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
        ListEmptyComponent={<EmptyState icon="check-circle" title="No completed crops" subtitle="Record your harvested crops here" />}
        showsVerticalScrollIndicator={false}
      />

      <TouchableOpacity
        style={[styles.fab, { backgroundColor: colors.primary, bottom: isWeb ? 100 : insets.bottom + 60 }]}
        onPress={() => setModalVisible(true)}
        activeOpacity={0.85}
      >
        <Feather name="plus" size={24} color="#fff" />
      </TouchableOpacity>

      <Modal visible={modalVisible} transparent animationType="slide" onRequestClose={() => setModalVisible(false)}>
        <View style={styles.overlay}>
          <View style={[styles.modalCard, { backgroundColor: colors.card, borderRadius: colors.radius + 4 }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: colors.text }]}>Add Harvest</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Feather name="x" size={22} color={colors.mutedForeground} />
              </TouchableOpacity>
            </View>
            <View style={styles.fields}>
              {[
                { label: 'Crop Name *', value: newCropName, setter: setNewCropName, placeholder: 'e.g. Rice', keyboard: 'default' as const },
                { label: 'Quantity Harvested', value: newQty, setter: setNewQty, placeholder: 'e.g. 500 kg', keyboard: 'default' as const },
                { label: 'Profit (₹) *', value: newProfit, setter: setNewProfit, placeholder: '0.00', keyboard: 'decimal-pad' as const },
              ].map(f => (
                <View key={f.label}>
                  <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>{f.label}</Text>
                  <TextInput
                    style={[styles.input, { backgroundColor: colors.input, color: colors.text, borderColor: colors.border, borderRadius: colors.radius }]}
                    placeholder={f.placeholder}
                    placeholderTextColor={colors.mutedForeground}
                    value={f.value}
                    onChangeText={f.setter}
                    keyboardType={f.keyboard}
                  />
                </View>
              ))}
            </View>
            <TouchableOpacity style={[styles.btn, { backgroundColor: colors.primary, opacity: saving ? 0.7 : 1 }]} onPress={handleAdd} disabled={saving}>
              <Text style={styles.btnText}>{saving ? 'Saving...' : 'Add Harvest'}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  summaryBar: { paddingHorizontal: 16, paddingVertical: 10, borderBottomWidth: 1 },
  summaryText: { fontSize: 13 },
  list: { paddingHorizontal: 16, paddingTop: 12 },
  card: { flexDirection: 'row', alignItems: 'flex-start', padding: 14, marginBottom: 10, gap: 12 },
  badge: { width: 40, height: 40, borderRadius: 10, alignItems: 'center', justifyContent: 'center', marginTop: 2 },
  info: { flex: 1, gap: 5 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  name: { fontSize: 15, fontWeight: '600' },
  completedTag: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 20 },
  completedText: { fontSize: 11, fontWeight: '600' },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  metaText: { fontSize: 12 },
  profit: { fontSize: 14, fontWeight: '700' },
  fab: { position: 'absolute', right: 20, width: 56, height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center', elevation: 8, shadowColor: '#10B981', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.4, shadowRadius: 8 },
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'flex-end' },
  modalCard: { padding: 24, gap: 16 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  modalTitle: { fontSize: 20, fontWeight: '700' },
  fields: { gap: 12 },
  fieldLabel: { fontSize: 13, fontWeight: '500', marginBottom: 4 },
  input: { borderWidth: 1, paddingHorizontal: 14, paddingVertical: 12, fontSize: 15 },
  btn: { paddingVertical: 14, borderRadius: 12, alignItems: 'center' },
  btnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
});

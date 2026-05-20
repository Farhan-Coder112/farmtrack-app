import React, { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  FlatList,
  Modal,
  Platform,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { InventoryCard } from '@/components/InventoryCard';
import { EmptyState } from '@/components/EmptyState';
import { useColors } from '@/hooks/useColors';
import { addInventoryItem, deleteInventoryItem, getInventory } from '@/services/dataService';
import type { InventoryItem } from '@/types';

const CATEGORIES = ['All', 'Seeds', 'Chemicals', 'Equipment', 'Fuel', 'Feed'];

export default function InventoryScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const isWeb = Platform.OS === 'web';

  const [items, setItems] = useState<InventoryItem[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [activeCategory, setActiveCategory] = useState('All');
  const [modalVisible, setModalVisible] = useState(false);

  const [newName, setNewName] = useState('');
  const [newQty, setNewQty] = useState('');
  const [newUnit, setNewUnit] = useState('');
  const [newCategory, setNewCategory] = useState('Seeds');
  const [newThreshold, setNewThreshold] = useState('');
  const [newCost, setNewCost] = useState('');
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setItems(await getInventory());
  }, []);

  useEffect(() => { load(); }, [load]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  }, [load]);

  const filtered = activeCategory === 'All'
    ? items
    : items.filter(i => i.category === activeCategory);

  const lowStockCount = items.filter(i => i.quantity <= i.lowStockThreshold).length;

  async function handleDelete(id: string) {
    Alert.alert('Delete Item', 'Remove this inventory item?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: async () => { await deleteInventoryItem(id); await load(); } },
    ]);
  }

  async function handleAdd() {
    if (!newName.trim()) { Alert.alert('Error', 'Name is required'); return; }
    const qty = parseFloat(newQty);
    if (isNaN(qty) || qty < 0) { Alert.alert('Error', 'Enter a valid quantity'); return; }
    setSaving(true);
    await addInventoryItem({
      name: newName.trim(),
      quantity: qty,
      unit: newUnit.trim() || 'units',
      category: newCategory,
      lowStockThreshold: parseFloat(newThreshold) || Math.floor(qty * 0.3),
      cost: parseFloat(newCost) || 0,
    });
    setSaving(false);
    setModalVisible(false);
    setNewName(''); setNewQty(''); setNewUnit(''); setNewCategory('Seeds'); setNewThreshold(''); setNewCost('');
    await load();
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Filter Tabs */}
      <View style={[styles.filterWrap, { borderBottomColor: colors.border }]}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filters}>
          {CATEGORIES.map(cat => (
            <TouchableOpacity
              key={cat}
              style={[
                styles.filterBtn,
                { borderRadius: 20, backgroundColor: activeCategory === cat ? colors.primary : colors.card },
              ]}
              onPress={() => setActiveCategory(cat)}
            >
              <Text style={[styles.filterText, { color: activeCategory === cat ? '#fff' : colors.textSecondary }]}>
                {cat}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {lowStockCount > 0 && (
        <View style={[styles.alertBanner, { backgroundColor: colors.warning + '15', borderBottomColor: colors.warning + '30' }]}>
          <Feather name="alert-triangle" size={14} color={colors.warning} />
          <Text style={[styles.alertText, { color: colors.warning }]}>{lowStockCount} item{lowStockCount !== 1 ? 's' : ''} running low on stock</Text>
        </View>
      )}

      <FlatList
        data={filtered}
        keyExtractor={item => item.id}
        renderItem={({ item }) => (
          <View>
            <InventoryCard item={item} />
            <TouchableOpacity
              style={styles.deleteRow}
              onPress={() => handleDelete(item.id)}
            >
              <Feather name="trash-2" size={13} color={colors.destructive} />
              <Text style={[styles.deleteText, { color: colors.destructive }]}>Remove</Text>
            </TouchableOpacity>
          </View>
        )}
        contentContainerStyle={[styles.list, { paddingBottom: isWeb ? 34 : insets.bottom + 90 }]}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
        ListEmptyComponent={<EmptyState icon="package" title="No inventory items" subtitle="Tap + to add stock items" />}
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
          <ScrollView style={[styles.modalScroll, { backgroundColor: colors.card }]} contentContainerStyle={styles.modalContent} keyboardShouldPersistTaps="handled">
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: colors.text }]}>Add Inventory Item</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Feather name="x" size={22} color={colors.mutedForeground} />
              </TouchableOpacity>
            </View>
            <View style={styles.fields}>
              {[
                { label: 'Item Name *', value: newName, setter: setNewName, placeholder: 'e.g. Fertilizer', keyboard: 'default' as const },
                { label: 'Quantity *', value: newQty, setter: setNewQty, placeholder: '0', keyboard: 'decimal-pad' as const },
                { label: 'Unit', value: newUnit, setter: setNewUnit, placeholder: 'e.g. bags, kg, liters', keyboard: 'default' as const },
                { label: 'Min Stock Threshold', value: newThreshold, setter: setNewThreshold, placeholder: 'Alert below this', keyboard: 'decimal-pad' as const },
                { label: 'Cost per Unit ($)', value: newCost, setter: setNewCost, placeholder: '0.00', keyboard: 'decimal-pad' as const },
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
              <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>Category</Text>
              <View style={styles.catRow}>
                {CATEGORIES.slice(1).map(cat => (
                  <TouchableOpacity
                    key={cat}
                    style={[styles.catBtn, { borderColor: colors.border, borderRadius: 8 }, newCategory === cat && { backgroundColor: colors.primary, borderColor: colors.primary }]}
                    onPress={() => setNewCategory(cat)}
                  >
                    <Text style={[styles.catText, { color: newCategory === cat ? '#fff' : colors.textSecondary }]}>{cat}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
            <TouchableOpacity style={[styles.btn, { backgroundColor: colors.primary, opacity: saving ? 0.7 : 1 }]} onPress={handleAdd} disabled={saving}>
              <Text style={styles.btnText}>{saving ? 'Saving...' : 'Add Item'}</Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  filterWrap: { borderBottomWidth: 1 },
  filters: { paddingHorizontal: 16, paddingVertical: 10, gap: 8 },
  filterBtn: { paddingHorizontal: 14, paddingVertical: 7 },
  filterText: { fontSize: 13, fontWeight: '600' },
  alertBanner: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 16, paddingVertical: 10, borderBottomWidth: 1 },
  alertText: { fontSize: 13, fontWeight: '500' },
  list: { paddingHorizontal: 16, paddingTop: 12 },
  deleteRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: -6, marginBottom: 12, marginLeft: 14 },
  deleteText: { fontSize: 12, fontWeight: '500' },
  fab: { position: 'absolute', right: 20, width: 56, height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center', elevation: 8, shadowColor: '#10B981', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.4, shadowRadius: 8 },
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'flex-end' },
  modalScroll: { maxHeight: '85%', borderTopLeftRadius: 20, borderTopRightRadius: 20 },
  modalContent: { padding: 24, gap: 16 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  modalTitle: { fontSize: 20, fontWeight: '700' },
  fields: { gap: 12 },
  fieldLabel: { fontSize: 13, fontWeight: '500', marginBottom: 4 },
  input: { borderWidth: 1, paddingHorizontal: 14, paddingVertical: 12, fontSize: 15 },
  catRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  catBtn: { paddingHorizontal: 12, paddingVertical: 8, borderWidth: 1 },
  catText: { fontSize: 12, fontWeight: '500' },
  btn: { paddingVertical: 14, borderRadius: 12, alignItems: 'center', marginTop: 4 },
  btnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
});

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
import { CropCard } from '@/components/CropCard';
import { EmptyState } from '@/components/EmptyState';
import { useColors } from '@/hooks/useColors';
import { addCompletedCrop, addCrop, deleteCrop, getCrops, updateCrop } from '@/services/dataService';
import type { Crop } from '@/types';

const STATUSES: Crop['status'][] = ['Planted', 'Growing', 'Harvest', 'Completed'];

const STATUS_COLORS: Record<string, string> = {
  Planted: '#F59E0B',
  Growing: '#10B981',
  Harvest: '#3B82F6',
  Completed: '#8B5CF6',
};

const UNITS = ['kg', 'quintal', 'ton', 'acre', 'hectare', 'seeds', 'plants', 'bags'];

function toDateInputValue(iso: string): string {
  return iso.slice(0, 10);
}

export default function CropsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const isWeb = Platform.OS === 'web';

  const [crops, setCrops] = useState<Crop[]>([]);
  const [search, setSearch] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);

  const [editingCrop, setEditingCrop] = useState<Crop | null>(null);
  const [newName, setNewName] = useState('');
  const [newVariety, setNewVariety] = useState('');
  const [newExpectedDate, setNewExpectedDate] = useState('');
  const [newQty, setNewQty] = useState('');
  const [newUnit, setNewUnit] = useState('kg');
  const [newStatus, setNewStatus] = useState<Crop['status']>('Planted');
  const [newNotes, setNewNotes] = useState('');
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    const data = await getCrops();
    setCrops(data);
  }, []);

  useEffect(() => { load(); }, [load]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  }, [load]);

  const filtered = crops.filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase())
  );

  async function handleDelete(id: string) {
    Alert.alert('Delete Crop', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete', style: 'destructive', onPress: async () => {
          await deleteCrop(id);
          await load();
        },
      },
    ]);
  }

  function resetForm() {
    setEditingCrop(null);
    setNewName(''); setNewVariety(''); setNewExpectedDate('');
    setNewQty(''); setNewUnit('kg'); setNewStatus('Planted'); setNewNotes('');
  }

  function handleEdit(crop: Crop) {
    setEditingCrop(crop);
    setNewName(crop.name);
    setNewVariety(crop.variety ?? '');
    setNewExpectedDate(crop.expectedHarvestDate ? crop.expectedHarvestDate.slice(0, 10) : '');
    setNewQty(crop.quantityPlanted ?? '');
    setNewUnit(crop.unit ?? 'kg');
    setNewStatus(crop.status);
    setNewNotes(crop.notes ?? '');
    setModalVisible(true);
  }

  async function handleSave() {
    if (!newName.trim()) { Alert.alert('Error', 'Crop name is required'); return; }
    setSaving(true);
    const data = {
      name: newName.trim(),
      variety: newVariety.trim() || undefined,
      expectedHarvestDate: newExpectedDate ? new Date(newExpectedDate).toISOString() : undefined,
      quantityPlanted: newQty.trim() || undefined,
      unit: newUnit,
      status: newStatus,
      notes: newNotes.trim() || undefined,
    };
    if (editingCrop) {
      const wasNotCompleted = editingCrop.status !== 'Completed';
      await updateCrop(editingCrop.id, data);
      if (newStatus === 'Completed' && wasNotCompleted) {
        await addCompletedCrop({
          cropName: newName.trim(),
          harvestDate: new Date().toISOString(),
          quantityHarvested: newQty.trim() ? `${newQty.trim()} ${newUnit}` : 'N/A',
          profit: 0,
        });
      }
    } else {
      await addCrop({ ...data, plantedDate: new Date().toISOString(), area: '' });
      if (newStatus === 'Completed') {
        await addCompletedCrop({
          cropName: newName.trim(),
          harvestDate: new Date().toISOString(),
          quantityHarvested: newQty.trim() ? `${newQty.trim()} ${newUnit}` : 'N/A',
          profit: 0,
        });
      }
    }
    setSaving(false);
    setModalVisible(false);
    resetForm();
    await load();
  }

  const topPad = isWeb ? 67 : insets.top;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: topPad + 16, backgroundColor: colors.background }]}>
        <Text style={[styles.title, { color: colors.text }]}>Crops</Text>
        <View style={[styles.searchBar, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Feather name="search" size={15} color={colors.mutedForeground} />
          <TextInput
            style={[styles.searchInput, { color: colors.text }]}
            placeholder="Search crops..."
            placeholderTextColor={colors.mutedForeground}
            value={search}
            onChangeText={setSearch}
          />
          {search ? (
            <TouchableOpacity onPress={() => setSearch('')}>
              <Feather name="x" size={15} color={colors.mutedForeground} />
            </TouchableOpacity>
          ) : null}
        </View>
      </View>

      <FlatList
        data={filtered}
        keyExtractor={item => item.id}
        renderItem={({ item }) => <CropCard crop={item} onEdit={handleEdit} onDelete={handleDelete} />}
        contentContainerStyle={[styles.list, { paddingBottom: isWeb ? 34 : insets.bottom + 90 }]}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
        ListEmptyComponent={
          <EmptyState
            icon="feather"
            title={search ? 'No crops match your search' : 'No crops yet'}
            subtitle="Tap + to add your first crop"
          />
        }
        showsVerticalScrollIndicator={false}
      />

      {/* FAB */}
      <TouchableOpacity
        style={[styles.fab, { backgroundColor: colors.primary, bottom: isWeb ? 100 : insets.bottom + 90 }]}
        onPress={() => setModalVisible(true)}
        activeOpacity={0.85}
      >
        <Feather name="plus" size={24} color="#fff" />
      </TouchableOpacity>

      {/* Add / Edit Modal */}
      <Modal visible={modalVisible} transparent animationType="slide" onRequestClose={() => { setModalVisible(false); resetForm(); }}>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalCard, { backgroundColor: colors.card, borderRadius: colors.radius + 4 }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: colors.text }]}>{editingCrop ? 'Edit Crop' : 'Add Crop'}</Text>
              <TouchableOpacity onPress={() => { setModalVisible(false); resetForm(); }}>
                <Feather name="x" size={22} color={colors.mutedForeground} />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} style={{ maxHeight: 480 }}>
              <View style={styles.modalFields}>

                {/* Crop Name */}
                <View>
                  <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>Crop Name *</Text>
                  <TextInput
                    style={[styles.modalInput, { backgroundColor: colors.input, color: colors.text, borderColor: colors.border, borderRadius: colors.radius }]}
                    placeholder="e.g. Rice, Wheat, Tomatoes"
                    placeholderTextColor={colors.mutedForeground}
                    value={newName}
                    onChangeText={setNewName}
                  />
                </View>

                {/* Variety */}
                <View>
                  <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>Variety</Text>
                  <TextInput
                    style={[styles.modalInput, { backgroundColor: colors.input, color: colors.text, borderColor: colors.border, borderRadius: colors.radius }]}
                    placeholder="e.g. Basmati, Hybrid"
                    placeholderTextColor={colors.mutedForeground}
                    value={newVariety}
                    onChangeText={setNewVariety}
                  />
                </View>

                {/* Date (auto) */}
                <View style={[styles.infoRow, { backgroundColor: colors.input, borderColor: colors.border, borderRadius: colors.radius }]}>
                  <Feather name="calendar" size={14} color={colors.mutedForeground} />
                  <Text style={[styles.infoLabel, { color: colors.textSecondary }]}>Date Planted</Text>
                  <Text style={[styles.infoValue, { color: colors.text }]}>
                    {new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </Text>
                  <View style={[styles.autoBadge, { backgroundColor: colors.primary + '20' }]}>
                    <Text style={[styles.autoText, { color: colors.primary }]}>Auto</Text>
                  </View>
                </View>

                {/* Expected Harvest Date */}
                <View>
                  <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>Expected Harvest Date</Text>
                  <TextInput
                    style={[styles.modalInput, { backgroundColor: colors.input, color: colors.text, borderColor: colors.border, borderRadius: colors.radius }]}
                    placeholder="YYYY-MM-DD"
                    placeholderTextColor={colors.mutedForeground}
                    value={newExpectedDate}
                    onChangeText={setNewExpectedDate}
                    keyboardType="numbers-and-punctuation"
                  />
                </View>

                {/* Quantity + Unit */}
                <View style={styles.qtyRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>Quantity Planted</Text>
                    <TextInput
                      style={[styles.modalInput, { backgroundColor: colors.input, color: colors.text, borderColor: colors.border, borderRadius: colors.radius }]}
                      placeholder="e.g. 50"
                      placeholderTextColor={colors.mutedForeground}
                      value={newQty}
                      onChangeText={setNewQty}
                      keyboardType="numeric"
                    />
                  </View>
                  <View style={{ width: 100 }}>
                    <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>Unit</Text>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 0 }}>
                      <View style={styles.unitRow}>
                        {UNITS.map(u => (
                          <TouchableOpacity
                            key={u}
                            style={[styles.unitBtn, { borderColor: colors.border }, newUnit === u && { backgroundColor: colors.primary, borderColor: colors.primary }]}
                            onPress={() => setNewUnit(u)}
                          >
                            <Text style={[styles.unitText, { color: newUnit === u ? '#fff' : colors.textSecondary }]}>{u}</Text>
                          </TouchableOpacity>
                        ))}
                      </View>
                    </ScrollView>
                  </View>
                </View>

                {/* Status */}
                <View>
                  <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>Crop Status</Text>
                  <View style={styles.statusGrid}>
                    {STATUSES.map(s => {
                      const col = STATUS_COLORS[s];
                      const active = newStatus === s;
                      return (
                        <TouchableOpacity
                          key={s}
                          style={[styles.statusBtn, { borderColor: active ? col : colors.border, backgroundColor: active ? col + '20' : 'transparent' }]}
                          onPress={() => setNewStatus(s)}
                        >
                          <View style={[styles.statusDot, { backgroundColor: col }]} />
                          <Text style={[styles.statusText, { color: active ? col : colors.textSecondary, fontWeight: active ? '700' : '500' }]}>{s}</Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                </View>

                {/* Notes */}
                <View>
                  <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>Notes</Text>
                  <TextInput
                    style={[styles.modalInput, styles.notesInput, { backgroundColor: colors.input, color: colors.text, borderColor: colors.border, borderRadius: colors.radius }]}
                    placeholder="Any additional notes..."
                    placeholderTextColor={colors.mutedForeground}
                    value={newNotes}
                    onChangeText={setNewNotes}
                    multiline
                    numberOfLines={3}
                    textAlignVertical="top"
                  />
                </View>

              </View>
            </ScrollView>

            <TouchableOpacity
              style={[styles.modalBtn, { backgroundColor: colors.primary, opacity: saving ? 0.7 : 1 }]}
              onPress={handleSave}
              disabled={saving}
            >
              <Text style={styles.modalBtnText}>{saving ? 'Saving...' : editingCrop ? 'Save Changes' : 'Add Crop'}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: 16, paddingBottom: 12, gap: 12 },
  title: { fontSize: 28, fontWeight: '800', letterSpacing: -0.5 },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 8,
  },
  searchInput: { flex: 1, fontSize: 14, padding: 0 },
  list: { paddingHorizontal: 16, paddingTop: 8 },
  fab: {
    position: 'absolute',
    right: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 8,
    shadowColor: '#10B981',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'flex-end',
  },
  modalCard: {
    padding: 24,
    gap: 16,
    maxHeight: '90%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  modalTitle: { fontSize: 20, fontWeight: '700' },
  modalFields: { gap: 14 },
  fieldLabel: { fontSize: 13, fontWeight: '500', marginBottom: 5 },
  modalInput: {
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
  },
  notesInput: {
    minHeight: 80,
    paddingTop: 12,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  infoLabel: { fontSize: 13, flex: 1 },
  infoValue: { fontSize: 14, fontWeight: '600' },
  autoBadge: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 20,
  },
  autoText: { fontSize: 10, fontWeight: '600' },
  qtyRow: { flexDirection: 'row', gap: 10, alignItems: 'flex-start' },
  unitRow: { flexDirection: 'row', gap: 6, paddingBottom: 2 },
  unitBtn: {
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderWidth: 1,
    borderRadius: 8,
  },
  unitText: { fontSize: 12, fontWeight: '500' },
  statusGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  statusBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderWidth: 1,
    borderRadius: 10,
    minWidth: '45%',
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  statusText: { fontSize: 13 },
  modalBtn: {
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  modalBtnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
});

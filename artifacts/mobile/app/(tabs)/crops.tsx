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
import { CropCard } from '@/components/CropCard';
import { EmptyState } from '@/components/EmptyState';
import { useColors } from '@/hooks/useColors';
import { addCrop, deleteCrop, getCrops } from '@/services/dataService';
import type { Crop } from '@/types';

const STATUSES: Crop['status'][] = ['Growing', 'Harvested', 'Failed'];

export default function CropsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const isWeb = Platform.OS === 'web';

  const [crops, setCrops] = useState<Crop[]>([]);
  const [search, setSearch] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);

  const [newName, setNewName] = useState('');
  const [newArea, setNewArea] = useState('');
  const [newStatus, setNewStatus] = useState<Crop['status']>('Growing');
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

  async function handleAdd() {
    if (!newName.trim()) { Alert.alert('Error', 'Crop name is required'); return; }
    setSaving(true);
    await addCrop({
      name: newName.trim(),
      area: newArea.trim() || '1 acre',
      status: newStatus,
      plantedDate: new Date().toISOString(),
    });
    setSaving(false);
    setModalVisible(false);
    setNewName(''); setNewArea(''); setNewStatus('Growing');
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
        renderItem={({ item }) => <CropCard crop={item} onDelete={handleDelete} />}
        contentContainerStyle={[
          styles.list,
          { paddingBottom: isWeb ? 34 : insets.bottom + 90 },
        ]}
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

      {/* Add Modal */}
      <Modal visible={modalVisible} transparent animationType="slide" onRequestClose={() => setModalVisible(false)}>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalCard, { backgroundColor: colors.card, borderRadius: colors.radius + 4 }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: colors.text }]}>Add Crop</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Feather name="x" size={22} color={colors.mutedForeground} />
              </TouchableOpacity>
            </View>

            <View style={styles.modalFields}>
              <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>Crop Name *</Text>
              <TextInput
                style={[styles.modalInput, { backgroundColor: colors.input, color: colors.text, borderColor: colors.border, borderRadius: colors.radius }]}
                placeholder="e.g. Maize, Tomatoes"
                placeholderTextColor={colors.mutedForeground}
                value={newName}
                onChangeText={setNewName}
              />

              <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>Area</Text>
              <TextInput
                style={[styles.modalInput, { backgroundColor: colors.input, color: colors.text, borderColor: colors.border, borderRadius: colors.radius }]}
                placeholder="e.g. 2.5 acres"
                placeholderTextColor={colors.mutedForeground}
                value={newArea}
                onChangeText={setNewArea}
              />

              <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>Status</Text>
              <View style={styles.statusRow}>
                {STATUSES.map(s => (
                  <TouchableOpacity
                    key={s}
                    style={[
                      styles.statusBtn,
                      { borderColor: colors.border, borderRadius: 8 },
                      newStatus === s && { backgroundColor: colors.primary, borderColor: colors.primary },
                    ]}
                    onPress={() => setNewStatus(s)}
                  >
                    <Text style={[styles.statusText, { color: newStatus === s ? '#fff' : colors.textSecondary }]}>{s}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <TouchableOpacity
              style={[styles.modalBtn, { backgroundColor: colors.primary, opacity: saving ? 0.7 : 1 }]}
              onPress={handleAdd}
              disabled={saving}
            >
              <Text style={styles.modalBtnText}>{saving ? 'Saving...' : 'Add Crop'}</Text>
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
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  modalTitle: { fontSize: 20, fontWeight: '700' },
  modalFields: { gap: 10 },
  fieldLabel: { fontSize: 13, fontWeight: '500' },
  modalInput: {
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
  },
  statusRow: { flexDirection: 'row', gap: 8 },
  statusBtn: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderWidth: 1,
  },
  statusText: { fontSize: 13, fontWeight: '500' },
  modalBtn: {
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  modalBtnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
});

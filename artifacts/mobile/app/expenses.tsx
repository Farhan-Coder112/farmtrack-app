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
import { ExpenseCard } from '@/components/ExpenseCard';
import { EmptyState } from '@/components/EmptyState';
import { useColors } from '@/hooks/useColors';
import { addExpense, deleteExpense, getExpenses } from '@/services/dataService';
import type { Expense } from '@/types';

const CATEGORIES = ['Labor', 'Seeds', 'Chemicals', 'Fuel', 'Equipment', 'Feed', 'Other'];

function thisMonthTotal(expenses: Expense[]): number {
  const start = new Date();
  start.setDate(1); start.setHours(0, 0, 0, 0);
  return expenses.filter(e => new Date(e.date) >= start).reduce((s, e) => s + e.amount, 0);
}

export default function ExpensesScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const isWeb = Platform.OS === 'web';

  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newAmount, setNewAmount] = useState('');
  const [newCategory, setNewCategory] = useState('Labor');
  const [newNotes, setNewNotes] = useState('');
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setExpenses(await getExpenses());
  }, []);

  useEffect(() => { load(); }, [load]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  }, [load]);

  async function handleDelete(id: string) {
    Alert.alert('Delete Expense', 'Remove this expense?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: async () => { await deleteExpense(id); await load(); } },
    ]);
  }

  async function handleAdd() {
    if (!newTitle.trim()) { Alert.alert('Error', 'Title is required'); return; }
    const amt = parseFloat(newAmount);
    if (isNaN(amt) || amt <= 0) { Alert.alert('Error', 'Enter a valid amount'); return; }
    setSaving(true);
    await addExpense({ title: newTitle.trim(), amount: amt, category: newCategory, date: new Date().toISOString(), notes: newNotes.trim() || undefined });
    setSaving(false);
    setModalVisible(false);
    setNewTitle(''); setNewAmount(''); setNewCategory('Labor'); setNewNotes('');
    await load();
  }

  const monthTotal = thisMonthTotal(expenses);
  const allTotal = expenses.reduce((s, e) => s + e.amount, 0);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Summary */}
      {expenses.length > 0 && (
        <View style={[styles.summaryRow, { borderBottomColor: colors.border }]}>
          <View style={[styles.summaryBox, { backgroundColor: colors.card, borderRadius: colors.radius }]}>
            <Text style={[styles.sumVal, { color: colors.destructive }]}>₹{monthTotal.toLocaleString('en-IN')}</Text>
            <Text style={[styles.sumLbl, { color: colors.textSecondary }]}>This Month</Text>
          </View>
          <View style={[styles.summaryBox, { backgroundColor: colors.card, borderRadius: colors.radius }]}>
            <Text style={[styles.sumVal, { color: colors.text }]}>₹{allTotal.toLocaleString('en-IN')}</Text>
            <Text style={[styles.sumLbl, { color: colors.textSecondary }]}>Total</Text>
          </View>
          <View style={[styles.summaryBox, { backgroundColor: colors.card, borderRadius: colors.radius }]}>
            <Text style={[styles.sumVal, { color: colors.info ?? '#3B82F6' }]}>{expenses.length}</Text>
            <Text style={[styles.sumLbl, { color: colors.textSecondary }]}>Records</Text>
          </View>
        </View>
      )}

      <FlatList
        data={expenses}
        keyExtractor={item => item.id}
        renderItem={({ item }) => <ExpenseCard expense={item} onDelete={handleDelete} />}
        contentContainerStyle={[styles.list, { paddingBottom: isWeb ? 34 : insets.bottom + 90 }]}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
        ListEmptyComponent={<EmptyState icon="dollar-sign" title="No expenses yet" subtitle="Track your farm spending by tapping +" />}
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
              <Text style={[styles.modalTitle, { color: colors.text }]}>Add Expense</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Feather name="x" size={22} color={colors.mutedForeground} />
              </TouchableOpacity>
            </View>
            <View style={styles.fields}>
              {[
                { label: 'Title *', value: newTitle, setter: setNewTitle, placeholder: 'e.g. Fertilizer Purchase', keyboard: 'default' as const },
                { label: 'Amount (₹) *', value: newAmount, setter: setNewAmount, placeholder: '0.00', keyboard: 'decimal-pad' as const },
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
                {CATEGORIES.map(cat => (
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
              <Text style={styles.btnText}>{saving ? 'Saving...' : 'Add Expense'}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  summaryRow: { flexDirection: 'row', gap: 8, padding: 12, paddingHorizontal: 16, borderBottomWidth: 1 },
  summaryBox: { flex: 1, padding: 12, alignItems: 'center', gap: 2 },
  sumVal: { fontSize: 16, fontWeight: '700' },
  sumLbl: { fontSize: 10, fontWeight: '500' },
  list: { paddingHorizontal: 16, paddingTop: 12 },
  fab: { position: 'absolute', right: 20, width: 56, height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center', elevation: 8, shadowColor: '#10B981', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.4, shadowRadius: 8 },
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'flex-end' },
  modalCard: { padding: 24, gap: 16 },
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

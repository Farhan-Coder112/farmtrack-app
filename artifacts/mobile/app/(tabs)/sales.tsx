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
import { SaleCard } from '@/components/SaleCard';
import { EmptyState } from '@/components/EmptyState';
import { useColors } from '@/hooks/useColors';
import { addSale, getCustomers, getSales } from '@/services/dataService';
import type { Customer, Sale } from '@/types';

function thisMonthTotal(sales: Sale[]): number {
  const start = new Date();
  start.setDate(1); start.setHours(0, 0, 0, 0);
  return sales.filter(s => new Date(s.date) >= start).reduce((sum, s) => sum + s.amount, 0);
}

export default function SalesScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const isWeb = Platform.OS === 'web';

  const [sales, setSales] = useState<Sale[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);

  const [selCustomer, setSelCustomer] = useState('');
  const [cropName, setCropName] = useState('');
  const [amount, setAmount] = useState('');
  const [quantity, setQuantity] = useState('');
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    const [s, c] = await Promise.all([getSales(), getCustomers()]);
    setSales(s);
    setCustomers(c);
  }, []);

  useEffect(() => { load(); }, [load]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  }, [load]);

  async function handleAdd() {
    if (!selCustomer.trim()) { Alert.alert('Error', 'Customer name is required'); return; }
    if (!cropName.trim()) { Alert.alert('Error', 'Crop name is required'); return; }
    const amt = parseFloat(amount);
    if (isNaN(amt) || amt <= 0) { Alert.alert('Error', 'Enter a valid amount'); return; }
    setSaving(true);
    const customer = customers.find(c => c.name === selCustomer);
    await addSale({
      customerId: customer?.id ?? '',
      customerName: selCustomer.trim(),
      cropName: cropName.trim(),
      amount: amt,
      quantity: quantity.trim() || '1 unit',
      date: new Date().toISOString(),
    });
    setSaving(false);
    setModalVisible(false);
    setSelCustomer(''); setCropName(''); setAmount(''); setQuantity('');
    await load();
  }

  const topPad = isWeb ? 67 : insets.top;
  const monthTotal = thisMonthTotal(sales);
  const allTotal = sales.reduce((sum, s) => sum + s.amount, 0);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: topPad + 16, backgroundColor: colors.background }]}>
        <Text style={[styles.title, { color: colors.text }]}>Sales</Text>
        <View style={styles.statsRow}>
          <View style={[styles.statBox, { backgroundColor: colors.card, borderRadius: colors.radius }]}>
            <Text style={[styles.statVal, { color: colors.primary }]}>₹{monthTotal.toLocaleString('en-IN')}</Text>
            <Text style={[styles.statLbl, { color: colors.textSecondary }]}>This Month</Text>
          </View>
          <View style={[styles.statBox, { backgroundColor: colors.card, borderRadius: colors.radius }]}>
            <Text style={[styles.statVal, { color: colors.text }]}>₹{allTotal.toLocaleString('en-IN')}</Text>
            <Text style={[styles.statLbl, { color: colors.textSecondary }]}>All Time</Text>
          </View>
          <View style={[styles.statBox, { backgroundColor: colors.card, borderRadius: colors.radius }]}>
            <Text style={[styles.statVal, { color: colors.info ?? '#3B82F6' }]}>{sales.length}</Text>
            <Text style={[styles.statLbl, { color: colors.textSecondary }]}>Transactions</Text>
          </View>
        </View>
      </View>

      <FlatList
        data={sales}
        keyExtractor={item => item.id}
        renderItem={({ item }) => <SaleCard sale={item} />}
        contentContainerStyle={[styles.list, { paddingBottom: isWeb ? 34 : insets.bottom + 90 }]}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
        ListEmptyComponent={<EmptyState icon="trending-up" title="No sales yet" subtitle="Tap + to record your first sale" />}
        showsVerticalScrollIndicator={false}
      />

      <TouchableOpacity
        style={[styles.fab, { backgroundColor: colors.primary, bottom: isWeb ? 100 : insets.bottom + 90 }]}
        onPress={() => setModalVisible(true)}
        activeOpacity={0.85}
      >
        <Feather name="plus" size={24} color="#fff" />
      </TouchableOpacity>

      <Modal visible={modalVisible} transparent animationType="slide" onRequestClose={() => setModalVisible(false)}>
        <View style={styles.overlay}>
          <View style={[styles.modalCard, { backgroundColor: colors.card, borderRadius: colors.radius + 4 }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: colors.text }]}>Record Sale</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Feather name="x" size={22} color={colors.mutedForeground} />
              </TouchableOpacity>
            </View>

            <View style={styles.fields}>
              {[
                { label: 'Customer Name *', value: selCustomer, setter: setSelCustomer, placeholder: 'e.g. Green Valley Market', keyboard: 'default' as const },
                { label: 'Crop Sold *', value: cropName, setter: setCropName, placeholder: 'e.g. Rice, Wheat', keyboard: 'default' as const },
                { label: 'Amount (₹) *', value: amount, setter: setAmount, placeholder: '0.00', keyboard: 'decimal-pad' as const },
                { label: 'Quantity', value: quantity, setter: setQuantity, placeholder: 'e.g. 200 kg', keyboard: 'default' as const },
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

            <TouchableOpacity
              style={[styles.btn, { backgroundColor: colors.primary, opacity: saving ? 0.7 : 1 }]}
              onPress={handleAdd}
              disabled={saving}
            >
              <Text style={styles.btnText}>{saving ? 'Saving...' : 'Record Sale'}</Text>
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
  statsRow: { flexDirection: 'row', gap: 8 },
  statBox: { flex: 1, padding: 12, alignItems: 'center', gap: 2 },
  statVal: { fontSize: 16, fontWeight: '700' },
  statLbl: { fontSize: 10, fontWeight: '500' },
  list: { paddingHorizontal: 16, paddingTop: 8 },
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

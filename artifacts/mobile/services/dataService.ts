import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  getDoc,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { auth, db } from './firebase';
import type { Crop, CompletedCrop, InventoryItem, Expense, Customer, Sale, DashboardStats } from '@/types';

function uid(): string {
  const user = auth.currentUser;
  if (!user) throw new Error('Not authenticated');
  return user.uid;
}

function clean<T extends object>(obj: T): Partial<T> {
  return Object.fromEntries(
    Object.entries(obj).filter(([, v]) => v !== undefined)
  ) as Partial<T>;
}

function col(name: string) {
  return collection(db, 'users', uid(), name);
}

function docRef(name: string, id: string) {
  return doc(db, 'users', uid(), name, id);
}

function daysAgo(n: number): string {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString();
}

async function getList<T extends { id: string }>(name: string): Promise<T[]> {
  const snap = await getDocs(col(name));
  return snap.docs.map(d => ({ id: d.id, ...d.data() } as T));
}

export async function seedInitialData(): Promise<void> {
  const userDoc = doc(db, 'users', uid());
  const snap = await getDoc(userDoc);
  if (snap.exists() && snap.data()?.seeded) return;

  const crops: Omit<Crop, 'id'>[] = [
    { name: 'Rice', plantedDate: daysAgo(60), area: '2.5 acres', status: 'Growing' },
    { name: 'Corn', plantedDate: daysAgo(35), area: '1.8 acres', status: 'Planted' },
    { name: 'Wheat', plantedDate: daysAgo(90), area: '3.2 acres', status: 'Harvest' },
    { name: 'Tomatoes', plantedDate: daysAgo(120), area: '0.5 acres', status: 'Completed' },
    { name: 'Peppers', plantedDate: daysAgo(80), area: '0.3 acres', status: 'Growing' },
  ];
  const completed: Omit<CompletedCrop, 'id'>[] = [
    { cropName: 'Tomatoes', harvestDate: daysAgo(5), quantityHarvested: '480 kg', profit: 1200 },
    { cropName: 'Soybeans', harvestDate: daysAgo(30), quantityHarvested: '1200 kg', profit: 3400 },
    { cropName: 'Sunflowers', harvestDate: daysAgo(45), quantityHarvested: '620 kg', profit: 890 },
  ];
  const inventory: Omit<InventoryItem, 'id'>[] = [
    { name: 'Fertilizer (NPK)', quantity: 48, unit: 'bags', category: 'Chemicals', lowStockThreshold: 60, cost: 25 },
    { name: 'Rice Seeds', quantity: 200, unit: 'kg', category: 'Seeds', lowStockThreshold: 50, cost: 3 },
    { name: 'Pesticide', quantity: 15, unit: 'liters', category: 'Chemicals', lowStockThreshold: 20, cost: 18 },
    { name: 'Irrigation Pipes', quantity: 100, unit: 'units', category: 'Equipment', lowStockThreshold: 20, cost: 12 },
    { name: 'Farm Tools', quantity: 25, unit: 'units', category: 'Equipment', lowStockThreshold: 10, cost: 45 },
    { name: 'Diesel Fuel', quantity: 75, unit: 'liters', category: 'Fuel', lowStockThreshold: 100, cost: 1.2 },
    { name: 'Herbicide', quantity: 30, unit: 'liters', category: 'Chemicals', lowStockThreshold: 15, cost: 22 },
    { name: 'Animal Feed', quantity: 150, unit: 'kg', category: 'Feed', lowStockThreshold: 50, cost: 2 },
  ];
  const expenses: Omit<Expense, 'id'>[] = [
    { title: 'Fertilizer Purchase', amount: 450, category: 'Chemicals', date: daysAgo(3) },
    { title: 'Fuel Top-up', amount: 120, category: 'Fuel', date: daysAgo(8) },
    { title: 'Labor (Harvest)', amount: 800, category: 'Labor', date: daysAgo(5) },
    { title: 'Rice Seeds', amount: 250, category: 'Seeds', date: daysAgo(14) },
    { title: 'Equipment Repair', amount: 350, category: 'Equipment', date: daysAgo(20) },
    { title: 'Pesticide Spray', amount: 180, category: 'Chemicals', date: daysAgo(28) },
  ];
  const customers: Omit<Customer, 'id'>[] = [
    { name: 'Green Valley Market', phone: '+1 555-0101', email: 'gvm@example.com', totalSpending: 4500, purchases: 12 },
    { name: 'City Fresh Foods', phone: '+1 555-0202', email: 'cff@example.com', totalSpending: 2800, purchases: 7 },
    { name: 'Farm Direct Co.', phone: '+1 555-0303', email: 'fdc@example.com', totalSpending: 6200, purchases: 18 },
    { name: 'Local Restaurant Group', phone: '+1 555-0404', totalSpending: 1500, purchases: 5 },
  ];
  const sales: Omit<Sale, 'id'>[] = [
    { customerId: '1', customerName: 'Green Valley Market', cropName: 'Rice', amount: 800, quantity: '300 kg', date: daysAgo(4) },
    { customerId: '2', customerName: 'City Fresh Foods', cropName: 'Corn', amount: 450, quantity: '200 kg', date: daysAgo(10) },
    { customerId: '3', customerName: 'Farm Direct Co.', cropName: 'Wheat', amount: 1200, quantity: '500 kg', date: daysAgo(6) },
    { customerId: '4', customerName: 'Local Restaurant Group', cropName: 'Tomatoes', amount: 350, quantity: '120 kg', date: daysAgo(18) },
    { customerId: '1', customerName: 'Green Valley Market', cropName: 'Soybeans', amount: 650, quantity: '250 kg', date: daysAgo(30) },
  ];

  await Promise.all([
    ...crops.map(c => addDoc(col('crops'), clean(c))),
    ...completed.map(c => addDoc(col('completed_crops'), clean(c))),
    ...inventory.map(i => addDoc(col('inventory'), clean(i))),
    ...expenses.map(e => addDoc(col('expenses'), clean(e))),
    ...customers.map(c => addDoc(col('customers'), clean(c))),
    ...sales.map(s => addDoc(col('sales'), clean(s))),
    setDoc(userDoc, { seeded: true }, { merge: true }),
  ]);
}

// Crops
export async function getCrops(): Promise<Crop[]> {
  return getList<Crop>('crops');
}

export async function addCrop(crop: Omit<Crop, 'id'>): Promise<Crop> {
  const ref = await addDoc(col('crops'), clean(crop));
  return { id: ref.id, ...crop };
}

export async function updateCrop(id: string, updates: Partial<Crop>): Promise<void> {
  await updateDoc(docRef('crops', id), clean(updates));
}

export async function deleteCrop(id: string): Promise<void> {
  await deleteDoc(docRef('crops', id));
}

// Completed Crops
export async function getCompletedCrops(): Promise<CompletedCrop[]> {
  return getList<CompletedCrop>('completed_crops');
}

export async function addCompletedCrop(item: Omit<CompletedCrop, 'id'>): Promise<CompletedCrop> {
  const ref = await addDoc(col('completed_crops'), clean(item));
  return { id: ref.id, ...item };
}

// Inventory
export async function getInventory(): Promise<InventoryItem[]> {
  return getList<InventoryItem>('inventory');
}

export async function addInventoryItem(item: Omit<InventoryItem, 'id'>): Promise<InventoryItem> {
  const ref = await addDoc(col('inventory'), clean(item));
  return { id: ref.id, ...item };
}

export async function updateInventoryItem(id: string, updates: Partial<InventoryItem>): Promise<void> {
  await updateDoc(docRef('inventory', id), updates);
}

export async function deleteInventoryItem(id: string): Promise<void> {
  await deleteDoc(docRef('inventory', id));
}

// Expenses
export async function getExpenses(): Promise<Expense[]> {
  return getList<Expense>('expenses');
}

export async function addExpense(item: Omit<Expense, 'id'>): Promise<Expense> {
  const ref = await addDoc(col('expenses'), clean(item));
  return { id: ref.id, ...item };
}

export async function deleteExpense(id: string): Promise<void> {
  await deleteDoc(docRef('expenses', id));
}

// Customers
export async function getCustomers(): Promise<Customer[]> {
  return getList<Customer>('customers');
}

export async function addCustomer(item: Omit<Customer, 'id'>): Promise<Customer> {
  const ref = await addDoc(col('customers'), clean(item));
  return { id: ref.id, ...item };
}

export async function deleteCustomer(id: string): Promise<void> {
  await deleteDoc(docRef('customers', id));
}

// Sales
export async function getSales(): Promise<Sale[]> {
  return getList<Sale>('sales');
}

export async function addSale(item: Omit<Sale, 'id'>): Promise<Sale> {
  const ref = await addDoc(col('sales'), clean(item));
  return { id: ref.id, ...item };
}

// Dashboard
export async function getDashboardStats(): Promise<DashboardStats> {
  const [crops, completed, inventory, expenses, customers, sales] = await Promise.all([
    getCrops(), getCompletedCrops(), getInventory(), getExpenses(), getCustomers(), getSales(),
  ]);
  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();
  const monthlyExpenses = expenses
    .filter(e => e.date >= monthStart)
    .reduce((sum, e) => sum + e.amount, 0);
  const totalSales = sales.reduce((sum, s) => sum + s.amount, 0);
  return {
    growingCrops: crops.filter(c => c.status === 'Growing').length,
    completedCrops: completed.length,
    inventoryItems: inventory.length,
    monthlyExpenses,
    customers: customers.length,
    totalSales,
  };
}

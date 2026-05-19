import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Crop, CompletedCrop, InventoryItem, Expense, Customer, Sale, DashboardStats } from '@/types';

const KEYS = {
  CROPS: 'farmtrack_crops',
  COMPLETED_CROPS: 'farmtrack_completed_crops',
  INVENTORY: 'farmtrack_inventory',
  EXPENSES: 'farmtrack_expenses',
  CUSTOMERS: 'farmtrack_customers',
  SALES: 'farmtrack_sales',
  SEEDED: 'farmtrack_seeded',
};

function genId(): string {
  return Date.now().toString() + Math.random().toString(36).substr(2, 9);
}

function daysAgo(n: number): string {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString();
}

const SEED_CROPS: Crop[] = [
  { id: genId(), name: 'Rice', plantedDate: daysAgo(60), area: '2.5 acres', status: 'Growing' },
  { id: genId(), name: 'Corn', plantedDate: daysAgo(35), area: '1.8 acres', status: 'Growing' },
  { id: genId(), name: 'Wheat', plantedDate: daysAgo(90), area: '3.2 acres', status: 'Growing' },
  { id: genId(), name: 'Tomatoes', plantedDate: daysAgo(120), area: '0.5 acres', status: 'Harvested' },
  { id: genId(), name: 'Peppers', plantedDate: daysAgo(80), area: '0.3 acres', status: 'Failed' },
];

const SEED_COMPLETED: CompletedCrop[] = [
  { id: genId(), cropName: 'Tomatoes', harvestDate: daysAgo(5), quantityHarvested: '480 kg', profit: 1200 },
  { id: genId(), cropName: 'Soybeans', harvestDate: daysAgo(30), quantityHarvested: '1200 kg', profit: 3400 },
  { id: genId(), cropName: 'Sunflowers', harvestDate: daysAgo(45), quantityHarvested: '620 kg', profit: 890 },
];

const SEED_INVENTORY: InventoryItem[] = [
  { id: genId(), name: 'Fertilizer (NPK)', quantity: 48, unit: 'bags', category: 'Chemicals', lowStockThreshold: 60, cost: 25 },
  { id: genId(), name: 'Rice Seeds', quantity: 200, unit: 'kg', category: 'Seeds', lowStockThreshold: 50, cost: 3 },
  { id: genId(), name: 'Pesticide', quantity: 15, unit: 'liters', category: 'Chemicals', lowStockThreshold: 20, cost: 18 },
  { id: genId(), name: 'Irrigation Pipes', quantity: 100, unit: 'units', category: 'Equipment', lowStockThreshold: 20, cost: 12 },
  { id: genId(), name: 'Farm Tools', quantity: 25, unit: 'units', category: 'Equipment', lowStockThreshold: 10, cost: 45 },
  { id: genId(), name: 'Diesel Fuel', quantity: 75, unit: 'liters', category: 'Fuel', lowStockThreshold: 100, cost: 1.2 },
  { id: genId(), name: 'Herbicide', quantity: 30, unit: 'liters', category: 'Chemicals', lowStockThreshold: 15, cost: 22 },
  { id: genId(), name: 'Animal Feed', quantity: 150, unit: 'kg', category: 'Feed', lowStockThreshold: 50, cost: 2 },
];

const SEED_EXPENSES: Expense[] = [
  { id: genId(), title: 'Fertilizer Purchase', amount: 450, category: 'Chemicals', date: daysAgo(3) },
  { id: genId(), title: 'Fuel Top-up', amount: 120, category: 'Fuel', date: daysAgo(8) },
  { id: genId(), title: 'Labor (Harvest)', amount: 800, category: 'Labor', date: daysAgo(5) },
  { id: genId(), title: 'Rice Seeds', amount: 250, category: 'Seeds', date: daysAgo(14) },
  { id: genId(), title: 'Equipment Repair', amount: 350, category: 'Equipment', date: daysAgo(20) },
  { id: genId(), title: 'Pesticide Spray', amount: 180, category: 'Chemicals', date: daysAgo(28) },
];

const SEED_CUSTOMERS: Customer[] = [
  { id: genId(), name: 'Green Valley Market', phone: '+1 555-0101', email: 'gvm@example.com', totalSpending: 4500, purchases: 12 },
  { id: genId(), name: 'City Fresh Foods', phone: '+1 555-0202', email: 'cff@example.com', totalSpending: 2800, purchases: 7 },
  { id: genId(), name: 'Farm Direct Co.', phone: '+1 555-0303', email: 'fdc@example.com', totalSpending: 6200, purchases: 18 },
  { id: genId(), name: 'Local Restaurant Group', phone: '+1 555-0404', totalSpending: 1500, purchases: 5 },
];

const SEED_SALES: Sale[] = [
  { id: genId(), customerId: '1', customerName: 'Green Valley Market', cropName: 'Rice', amount: 800, quantity: '300 kg', date: daysAgo(4) },
  { id: genId(), customerId: '2', customerName: 'City Fresh Foods', cropName: 'Corn', amount: 450, quantity: '200 kg', date: daysAgo(10) },
  { id: genId(), customerId: '3', customerName: 'Farm Direct Co.', cropName: 'Wheat', amount: 1200, quantity: '500 kg', date: daysAgo(6) },
  { id: genId(), customerId: '4', customerName: 'Local Restaurant Group', cropName: 'Tomatoes', amount: 350, quantity: '120 kg', date: daysAgo(18) },
  { id: genId(), customerId: '1', customerName: 'Green Valley Market', cropName: 'Soybeans', amount: 650, quantity: '250 kg', date: daysAgo(30) },
];

async function getList<T>(key: string): Promise<T[]> {
  try {
    const raw = await AsyncStorage.getItem(key);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

async function setList<T>(key: string, data: T[]): Promise<void> {
  await AsyncStorage.setItem(key, JSON.stringify(data));
}

export async function seedInitialData(): Promise<void> {
  const seeded = await AsyncStorage.getItem(KEYS.SEEDED);
  if (seeded) return;
  await Promise.all([
    setList(KEYS.CROPS, SEED_CROPS),
    setList(KEYS.COMPLETED_CROPS, SEED_COMPLETED),
    setList(KEYS.INVENTORY, SEED_INVENTORY),
    setList(KEYS.EXPENSES, SEED_EXPENSES),
    setList(KEYS.CUSTOMERS, SEED_CUSTOMERS),
    setList(KEYS.SALES, SEED_SALES),
  ]);
  await AsyncStorage.setItem(KEYS.SEEDED, 'true');
}

// Crops
export async function getCrops(): Promise<Crop[]> {
  return getList<Crop>(KEYS.CROPS);
}

export async function addCrop(crop: Omit<Crop, 'id'>): Promise<Crop> {
  const newCrop: Crop = { ...crop, id: genId() };
  const crops = await getCrops();
  await setList(KEYS.CROPS, [newCrop, ...crops]);
  return newCrop;
}

export async function updateCrop(id: string, updates: Partial<Crop>): Promise<void> {
  const crops = await getCrops();
  await setList(KEYS.CROPS, crops.map(c => c.id === id ? { ...c, ...updates } : c));
}

export async function deleteCrop(id: string): Promise<void> {
  const crops = await getCrops();
  await setList(KEYS.CROPS, crops.filter(c => c.id !== id));
}

// Completed Crops
export async function getCompletedCrops(): Promise<CompletedCrop[]> {
  return getList<CompletedCrop>(KEYS.COMPLETED_CROPS);
}

export async function addCompletedCrop(item: Omit<CompletedCrop, 'id'>): Promise<CompletedCrop> {
  const newItem: CompletedCrop = { ...item, id: genId() };
  const list = await getCompletedCrops();
  await setList(KEYS.COMPLETED_CROPS, [newItem, ...list]);
  return newItem;
}

// Inventory
export async function getInventory(): Promise<InventoryItem[]> {
  return getList<InventoryItem>(KEYS.INVENTORY);
}

export async function addInventoryItem(item: Omit<InventoryItem, 'id'>): Promise<InventoryItem> {
  const newItem: InventoryItem = { ...item, id: genId() };
  const list = await getInventory();
  await setList(KEYS.INVENTORY, [newItem, ...list]);
  return newItem;
}

export async function updateInventoryItem(id: string, updates: Partial<InventoryItem>): Promise<void> {
  const list = await getInventory();
  await setList(KEYS.INVENTORY, list.map(i => i.id === id ? { ...i, ...updates } : i));
}

export async function deleteInventoryItem(id: string): Promise<void> {
  const list = await getInventory();
  await setList(KEYS.INVENTORY, list.filter(i => i.id !== id));
}

// Expenses
export async function getExpenses(): Promise<Expense[]> {
  return getList<Expense>(KEYS.EXPENSES);
}

export async function addExpense(item: Omit<Expense, 'id'>): Promise<Expense> {
  const newItem: Expense = { ...item, id: genId() };
  const list = await getExpenses();
  await setList(KEYS.EXPENSES, [newItem, ...list]);
  return newItem;
}

export async function deleteExpense(id: string): Promise<void> {
  const list = await getExpenses();
  await setList(KEYS.EXPENSES, list.filter(e => e.id !== id));
}

// Customers
export async function getCustomers(): Promise<Customer[]> {
  return getList<Customer>(KEYS.CUSTOMERS);
}

export async function addCustomer(item: Omit<Customer, 'id'>): Promise<Customer> {
  const newItem: Customer = { ...item, id: genId() };
  const list = await getCustomers();
  await setList(KEYS.CUSTOMERS, [newItem, ...list]);
  return newItem;
}

export async function deleteCustomer(id: string): Promise<void> {
  const list = await getCustomers();
  await setList(KEYS.CUSTOMERS, list.filter(c => c.id !== id));
}

// Sales
export async function getSales(): Promise<Sale[]> {
  return getList<Sale>(KEYS.SALES);
}

export async function addSale(item: Omit<Sale, 'id'>): Promise<Sale> {
  const newItem: Sale = { ...item, id: genId() };
  const list = await getSales();
  await setList(KEYS.SALES, [newItem, ...list]);
  return newItem;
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

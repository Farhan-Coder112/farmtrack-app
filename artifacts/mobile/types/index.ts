export interface User {
  id: string;
  name: string;
  email: string;
  farmName: string;
}

export interface Crop {
  id: string;
  name: string;
  variety?: string;
  plantedDate: string;
  expectedHarvestDate?: string;
  quantityPlanted?: string;
  unit?: string;
  area: string;
  status: 'Planted' | 'Growing' | 'Harvest' | 'Completed';
  notes?: string;
}

export interface CompletedCrop {
  id: string;
  cropName: string;
  harvestDate: string;
  quantityHarvested: string;
  profit: number;
}

export interface InventoryItem {
  id: string;
  name: string;
  quantity: number;
  unit: string;
  category: string;
  lowStockThreshold: number;
  cost: number;
}

export interface Expense {
  id: string;
  title: string;
  amount: number;
  category: string;
  date: string;
  notes?: string;
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  email?: string;
  totalSpending: number;
  purchases: number;
}

export interface Sale {
  id: string;
  customerId: string;
  customerName: string;
  cropName: string;
  amount: number;
  quantity: string;
  date: string;
}

export interface DashboardStats {
  growingCrops: number;
  completedCrops: number;
  inventoryItems: number;
  monthlyExpenses: number;
  customers: number;
  totalSales: number;
}

export interface Transaction {
  id: string;
  name: string;
  amount: number;
  tags: string[];
  date: string; // ISO string format
  createdAt: string; // ISO string format
}

export interface Tag {
  id: string;
  name: string;
  color?: string;
}

export interface BudgetData {
  transactions: Transaction[];
  tags: Tag[];
}

export type TabType = 'entry' | 'analysis';

export interface ChartData {
  category: string;
  amount: number;
  count: number;
}

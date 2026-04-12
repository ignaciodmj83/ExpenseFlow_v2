export type Category = string;

export interface Transaction {
  id: string;
  amount: number;
  category: string;
  description: string;
  date: string;
  type: 'income' | 'expense';
  userId: string;
}

export interface Budget {
  id: string;
  category: string;
  limit: number;
}

export interface AppConfig {
  categories: string[];
}

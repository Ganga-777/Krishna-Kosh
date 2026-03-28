export interface Category {
  id: string;
  name: string;
  color: string;
  isDefault: boolean;
}

export interface Expense {
  id: string;
  date: string;
  categoryId: string;
  amount: number;
  note: string;
}

export interface Budget {
  categoryId: string;
  limit: number;
}

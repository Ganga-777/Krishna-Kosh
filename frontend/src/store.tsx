import React, { createContext, useContext, useEffect, useReducer, useState, useCallback } from 'react';
import { subDays } from 'date-fns';
import { Category, Expense, Budget } from './types';
import { CATEGORY_COLORS } from './theme';
import storage from './storage';

const KEYS = {
  expenses: '@krishnakosh_expenses',
  categories: '@krishnakosh_categories',
  budgets: '@krishnakosh_budgets',
  seeded: '@krishnakosh_seeded',
};

const DEFAULT_CATEGORIES: Category[] = [
  { id: 'cat_food', name: 'Food', color: '#FF6B6B', isDefault: true },
  { id: 'cat_travel', name: 'Travel', color: '#4ECDC4', isDefault: true },
  { id: 'cat_shopping', name: 'Shopping', color: '#45B7D1', isDefault: true },
  { id: 'cat_entertainment', name: 'Entertainment', color: '#96CEB4', isDefault: true },
  { id: 'cat_health', name: 'Health', color: '#FFEAA7', isDefault: true },
  { id: 'cat_education', name: 'Education', color: '#DDA0DD', isDefault: true },
  { id: 'cat_bills', name: 'Bills', color: '#F39C12', isDefault: true },
  { id: 'cat_fuel', name: 'Fuel', color: '#E17055', isDefault: true },
  { id: 'cat_other', name: 'Other', color: '#A29BFE', isDefault: true },
];

const generateId = () => `${Date.now().toString(36)}_${Math.random().toString(36).substr(2, 5)}`;

const getSeedExpenses = (): Expense[] => {
  const today = new Date();
  return [
    { id: 'seed_1', date: subDays(today, 1).toISOString(), categoryId: 'cat_food', amount: 450, note: 'Dinner at restaurant' },
    { id: 'seed_2', date: subDays(today, 2).toISOString(), categoryId: 'cat_travel', amount: 1200, note: 'Uber rides' },
    { id: 'seed_3', date: subDays(today, 3).toISOString(), categoryId: 'cat_shopping', amount: 2500, note: 'New headphones' },
    { id: 'seed_4', date: subDays(today, 5).toISOString(), categoryId: 'cat_bills', amount: 3000, note: 'Electricity bill' },
    { id: 'seed_5', date: subDays(today, 7).toISOString(), categoryId: 'cat_entertainment', amount: 800, note: 'Movie tickets' },
    { id: 'seed_6', date: subDays(today, 10).toISOString(), categoryId: 'cat_fuel', amount: 1500, note: 'Petrol fill-up' },
    { id: 'seed_7', date: subDays(today, 4).toISOString(), categoryId: 'cat_food', amount: 200, note: 'Coffee and snacks' },
    { id: 'seed_8', date: subDays(today, 6).toISOString(), categoryId: 'cat_health', amount: 600, note: 'Pharmacy medicines' },
  ];
};

const DEFAULT_BUDGETS: Budget[] = [
  { categoryId: 'global', limit: 20000 },
  { categoryId: 'cat_food', limit: 5000 },
  { categoryId: 'cat_travel', limit: 3000 },
  { categoryId: 'cat_shopping', limit: 4000 },
];

interface AppState {
  expenses: Expense[];
  categories: Category[];
  budgets: Budget[];
  isLoaded: boolean;
}

type Action =
  | { type: 'LOAD'; payload: Omit<AppState, 'isLoaded'> }
  | { type: 'ADD_EXPENSE'; payload: Expense }
  | { type: 'UPDATE_EXPENSE'; payload: Expense }
  | { type: 'DELETE_EXPENSE'; payload: string }
  | { type: 'ADD_CATEGORY'; payload: Category }
  | { type: 'DELETE_CATEGORY'; payload: string }
  | { type: 'SET_BUDGET'; payload: Budget }
  | { type: 'REMOVE_BUDGET'; payload: string };

const initialState: AppState = {
  expenses: [],
  categories: [],
  budgets: [],
  isLoaded: false,
};

function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'LOAD':
      return { ...action.payload, isLoaded: true };
    case 'ADD_EXPENSE':
      return { ...state, expenses: [action.payload, ...state.expenses] };
    case 'UPDATE_EXPENSE':
      return {
        ...state,
        expenses: state.expenses.map(e => (e.id === action.payload.id ? action.payload : e)),
      };
    case 'DELETE_EXPENSE':
      return { ...state, expenses: state.expenses.filter(e => e.id !== action.payload) };
    case 'ADD_CATEGORY':
      return { ...state, categories: [...state.categories, action.payload] };
    case 'DELETE_CATEGORY':
      return {
        ...state,
        categories: state.categories.filter(c => c.id !== action.payload),
        expenses: state.expenses.map(e =>
          e.categoryId === action.payload ? { ...e, categoryId: 'cat_other' } : e
        ),
      };
    case 'SET_BUDGET': {
      const exists = state.budgets.some(b => b.categoryId === action.payload.categoryId);
      return {
        ...state,
        budgets: exists
          ? state.budgets.map(b => (b.categoryId === action.payload.categoryId ? action.payload : b))
          : [...state.budgets, action.payload],
      };
    }
    case 'REMOVE_BUDGET':
      return { ...state, budgets: state.budgets.filter(b => b.categoryId !== action.payload) };
    default:
      return state;
  }
}

interface AppContextType extends AppState {
  addExpense: (data: Omit<Expense, 'id'>) => void;
  updateExpense: (expense: Expense) => void;
  deleteExpense: (id: string) => void;
  addCategory: (name: string) => Category;
  deleteCategory: (id: string) => void;
  setBudget: (categoryId: string, limit: number) => void;
  removeBudget: (categoryId: string) => void;
  toast: { message: string; type: 'success' | 'error' } | null;
  showToast: (message: string, type?: 'success' | 'error') => void;
}

const AppContext = createContext<AppContextType | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const showToast = useCallback((message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 2500);
  }, []);

  useEffect(() => {
    (async () => {
      try {
        const seeded = await storage.getItem(KEYS.seeded);
        if (!seeded) {
          const categories = DEFAULT_CATEGORIES;
          const expenses = getSeedExpenses();
          const budgets = DEFAULT_BUDGETS;
          await Promise.all([
            storage.setItem(KEYS.categories, JSON.stringify(categories)),
            storage.setItem(KEYS.expenses, JSON.stringify(expenses)),
            storage.setItem(KEYS.budgets, JSON.stringify(budgets)),
            storage.setItem(KEYS.seeded, 'true'),
          ]);
          dispatch({ type: 'LOAD', payload: { categories, expenses, budgets } });
        } else {
          const [cats, exps, buds] = await Promise.all([
            storage.getItem(KEYS.categories),
            storage.getItem(KEYS.expenses),
            storage.getItem(KEYS.budgets),
          ]);
          dispatch({
            type: 'LOAD',
            payload: {
              categories: cats ? JSON.parse(cats) : DEFAULT_CATEGORIES,
              expenses: exps ? JSON.parse(exps) : [],
              budgets: buds ? JSON.parse(buds) : [],
            },
          });
        }
      } catch (e) {
        console.error('Failed to load data', e);
        dispatch({
          type: 'LOAD',
          payload: { categories: DEFAULT_CATEGORIES, expenses: [], budgets: [] },
        });
      }
    })();
  }, []);

  useEffect(() => {
    if (state.isLoaded) {
      storage.setItem(KEYS.expenses, JSON.stringify(state.expenses));
    }
  }, [state.expenses, state.isLoaded]);

  useEffect(() => {
    if (state.isLoaded) {
      storage.setItem(KEYS.categories, JSON.stringify(state.categories));
    }
  }, [state.categories, state.isLoaded]);

  useEffect(() => {
    if (state.isLoaded) {
      storage.setItem(KEYS.budgets, JSON.stringify(state.budgets));
    }
  }, [state.budgets, state.isLoaded]);

  const addExpense = useCallback(
    (data: Omit<Expense, 'id'>) => {
      dispatch({ type: 'ADD_EXPENSE', payload: { ...data, id: generateId() } });
      showToast('Expense added successfully!');
    },
    [showToast]
  );

  const updateExpense = useCallback(
    (expense: Expense) => {
      dispatch({ type: 'UPDATE_EXPENSE', payload: expense });
      showToast('Expense updated!');
    },
    [showToast]
  );

  const deleteExpense = useCallback(
    (id: string) => {
      dispatch({ type: 'DELETE_EXPENSE', payload: id });
      showToast('Expense deleted!');
    },
    [showToast]
  );

  const addCategory = useCallback(
    (name: string): Category => {
      const colorIndex = state.categories.length % CATEGORY_COLORS.length;
      const newCat: Category = {
        id: generateId(),
        name,
        color: CATEGORY_COLORS[colorIndex],
        isDefault: false,
      };
      dispatch({ type: 'ADD_CATEGORY', payload: newCat });
      showToast(`Category "${name}" added!`);
      return newCat;
    },
    [state.categories.length, showToast]
  );

  const deleteCategory = useCallback(
    (id: string) => {
      dispatch({ type: 'DELETE_CATEGORY', payload: id });
      showToast('Category deleted!');
    },
    [showToast]
  );

  const setBudgetFn = useCallback(
    (categoryId: string, limit: number) => {
      dispatch({ type: 'SET_BUDGET', payload: { categoryId, limit } });
      showToast('Budget updated!');
    },
    [showToast]
  );

  const removeBudget = useCallback(
    (categoryId: string) => {
      dispatch({ type: 'REMOVE_BUDGET', payload: categoryId });
      showToast('Budget removed!');
    },
    [showToast]
  );

  return (
    <AppContext.Provider
      value={{
        ...state,
        addExpense,
        updateExpense,
        deleteExpense,
        addCategory,
        deleteCategory,
        setBudget: setBudgetFn,
        removeBudget,
        toast,
        showToast,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
};

import type { BudgetData, Tag } from '../types';

const STORAGE_KEY = 'budget-tracker-data';

const defaultTags: Tag[] = [
  { id: '1', name: 'groceries' },
  { id: '2', name: 'eating out' },
  { id: '3', name: 'going out' },
  { id: '4', name: 'purchases' },
  { id: '5', name: 'gas' },
];

const defaultData: BudgetData = {
  transactions: [],
  tags: defaultTags,
};

export const loadData = (): BudgetData => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      // Ensure we have the default tags if none exist
      if (!parsed.tags || parsed.tags.length === 0) {
        parsed.tags = defaultTags;
      }
      return parsed;
    }
  } catch (error) {
    console.error('Error loading data from localStorage:', error);
  }
  return defaultData;
};

export const saveData = (data: BudgetData): void => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (error) {
    console.error('Error saving data to localStorage:', error);
  }
};

export const generateId = (): string => {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
};

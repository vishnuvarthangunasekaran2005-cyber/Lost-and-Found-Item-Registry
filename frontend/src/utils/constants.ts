import { ItemCategory } from '../types';

export const CATEGORY_LABELS: Record<ItemCategory, string> = {
  ELECTRONICS: 'Electronics',
  DOCUMENTS: 'Documents & IDs',
  WALLETS_BAGS: 'Wallets & Bags',
  KEYS: 'Keys',
  JEWELRY_WATCHES: 'Jewelry & Watches',
  CLOTHING: 'Clothing',
  ACCESSORIES: 'Accessories',
  PETS: 'Pets',
  OTHER: 'Other',
};

export const CATEGORIES: ItemCategory[] = Object.keys(CATEGORY_LABELS) as ItemCategory[];

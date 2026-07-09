'use client';

import { create } from 'zustand';
import type { Ingredient } from '@/types';

interface InventoryState {
  ingredients: Ingredient[];
  setIngredients: (ingredients: Ingredient[]) => void;
  lowStockCount: () => number;
}

export const useInventoryStore = create<InventoryState>()((set, get) => ({
  ingredients: [],
  setIngredients: (ingredients) => set({ ingredients }),
  lowStockCount: () => get().ingredients.filter((i) => i.quantity <= i.minStock).length,
}));

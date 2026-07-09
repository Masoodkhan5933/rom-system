'use client';

import { create } from 'zustand';
import type { Order } from '@/types';

interface OrderState {
  activeOrders: Order[];
  selectedOrder: Order | null;
  setActiveOrders: (orders: Order[]) => void;
  setSelectedOrder: (order: Order | null) => void;
  updateOrderInList: (order: Order) => void;
}

export const useOrderStore = create<OrderState>()((set) => ({
  activeOrders: [],
  selectedOrder: null,
  setActiveOrders: (activeOrders) => set({ activeOrders }),
  setSelectedOrder: (selectedOrder) => set({ selectedOrder }),
  updateOrderInList: (order) =>
    set((state) => ({
      activeOrders: state.activeOrders.map((o) => (o.id === order.id ? order : o)),
      selectedOrder: state.selectedOrder?.id === order.id ? order : state.selectedOrder,
    })),
}));

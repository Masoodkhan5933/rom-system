import { randomUUID } from 'crypto';
import { getDatabase, saveDatabase } from '@/services/data-store';
import { siteConfig } from '@/lib/config';
import type {
  Address,
  AnalyticsSummary,
  CartItemSelection,
  Coupon,
  Ingredient,
  MenuCategory,
  MenuItem,
  Order,
  OrderItem,
  OrderStatus,
} from '@/types';
import type { CheckoutInput } from '@/schemas';

export function getCategories(): MenuCategory[] {
  return getDatabase().categories.sort((a, b) => a.sortOrder - b.sortOrder);
}

export function getMenuItems(filters?: {
  categoryId?: string;
  search?: string;
  popular?: boolean;
  featured?: boolean;
}): MenuItem[] {
  let items = getDatabase().menuItems.filter((i) => i.isAvailable);
  if (filters?.categoryId) items = items.filter((i) => i.categoryId === filters.categoryId);
  if (filters?.popular) items = items.filter((i) => i.isPopular);
  if (filters?.featured) items = items.filter((i) => i.isFeatured);
  if (filters?.search) {
    const q = filters.search.toLowerCase();
    items = items.filter(
      (i) =>
        i.name.toLowerCase().includes(q) ||
        i.description.toLowerCase().includes(q) ||
        i.tags.some((t) => t.toLowerCase().includes(q)),
    );
  }
  return items;
}

export function getMenuItemById(id: string): MenuItem | undefined {
  return getDatabase().menuItems.find((i) => i.id === id);
}

export function getAllMenuItems(): MenuItem[] {
  return getDatabase().menuItems;
}

export function createMenuItem(data: Omit<MenuItem, 'id' | 'sizes' | 'addons'> & {
  sizes?: MenuItem['sizes'];
  addons?: MenuItem['addons'];
}): MenuItem {
  const db = getDatabase();
  const item: MenuItem = {
    id: randomUUID(),
    sizes: data.sizes ?? [],
    addons: data.addons ?? [],
    ...data,
  };
  db.menuItems.push(item);
  saveDatabase(db);
  return item;
}

export function updateMenuItem(id: string, data: Partial<MenuItem>): MenuItem {
  const db = getDatabase();
  const idx = db.menuItems.findIndex((i) => i.id === id);
  if (idx === -1) throw new Error('Menu item not found');
  db.menuItems[idx] = { ...db.menuItems[idx], ...data };
  saveDatabase(db);
  return db.menuItems[idx];
}

export function deleteMenuItem(id: string): void {
  const db = getDatabase();
  db.menuItems = db.menuItems.filter((i) => i.id !== id);
  saveDatabase(db);
}

export function calculateItemPrice(
  item: MenuItem,
  selection: CartItemSelection,
): number {
  let price = item.basePrice;
  if (item.discountPercent) {
    price = Math.round(price * (1 - item.discountPercent / 100));
  }
  if (selection.sizeId) {
    const size = item.sizes.find((s) => s.id === selection.sizeId);
    if (size) price += size.priceModifier;
  }
  for (const addonId of selection.addonIds) {
    const addon = item.addons.find((a) => a.id === addonId);
    if (addon) price += addon.price;
  }
  return price * selection.quantity;
}

export function buildOrderItems(selections: CartItemSelection[]): OrderItem[] {
  const db = getDatabase();
  return selections.map((sel) => {
    const menuItem = db.menuItems.find((i) => i.id === sel.menuItemId);
    if (!menuItem) throw new Error(`Menu item ${sel.menuItemId} not found`);
    const unitPrice = calculateItemPrice(menuItem, { ...sel, quantity: 1 });
    const size = sel.sizeId ? menuItem.sizes.find((s) => s.id === sel.sizeId) : undefined;
    const addons = sel.addonIds
      .map((id) => menuItem.addons.find((a) => a.id === id))
      .filter(Boolean)
      .map((a) => ({ name: a!.name, price: a!.price }));
    return {
      id: randomUUID(),
      menuItemId: sel.menuItemId,
      name: menuItem.name,
      quantity: sel.quantity,
      unitPrice,
      sizeName: size?.name,
      addons,
      notes: sel.notes,
      subtotal: unitPrice * sel.quantity,
    };
  });
}

export function validateCoupon(code: string, subtotal: number): Coupon | null {
  const db = getDatabase();
  const coupon = db.coupons.find(
    (c) => c.code.toUpperCase() === code.toUpperCase() && c.isActive,
  );
  if (!coupon) return null;
  if (coupon.usedCount >= coupon.maxUses) return null;
  if (subtotal < coupon.minOrderAmount) return null;
  if (coupon.expiresAt && new Date(coupon.expiresAt) < new Date()) return null;
  return coupon;
}

export function calculateDiscount(coupon: Coupon, subtotal: number): number {
  if (coupon.discountType === 'percentage') {
    return Math.round(subtotal * (coupon.discountValue / 100));
  }
  return Math.min(coupon.discountValue, subtotal);
}

export function createOrder(input: CheckoutInput, userId?: string): Order {
  const db = getDatabase();
  const orderItems = buildOrderItems(input.items);
  const subtotal = orderItems.reduce((sum, i) => sum + i.subtotal, 0);
  let discount = 0;
  if (input.couponCode) {
    const coupon = validateCoupon(input.couponCode, subtotal);
    if (coupon) {
      discount = calculateDiscount(coupon, subtotal);
      coupon.usedCount += 1;
    }
  }
  const tax = Math.round((subtotal - discount) * siteConfig.taxRate);
  const deliveryFee =
    input.type === 'delivery' && subtotal < siteConfig.freeDeliveryThreshold
      ? siteConfig.deliveryFee
      : 0;
  const total = subtotal - discount + tax + deliveryFee;
  const now = new Date().toISOString();
  const orderNumber = `SV${String(db.orders.length + 1001).padStart(4, '0')}`;

  let deliveryAddress: Address | undefined;
  if (input.addressId) {
    deliveryAddress = db.addresses.find((a) => a.id === input.addressId);
  } else if (input.deliveryAddress) {
    deliveryAddress = { id: randomUUID(), userId: userId ?? 'guest', ...input.deliveryAddress };
  }

  const order: Order = {
    id: randomUUID(),
    orderNumber,
    userId,
    customerName: input.customerName,
    customerEmail: input.customerEmail,
    customerPhone: input.customerPhone,
    type: input.type,
    status: 'pending',
    items: orderItems,
    subtotal,
    tax,
    deliveryFee,
    discount,
    total,
    couponCode: input.couponCode,
    tableNumber: input.tableNumber,
    deliveryAddress,
    notes: input.notes,
    paymentMethod: input.paymentMethod,
    paymentStatus: input.paymentMethod === 'card' ? 'pending' : 'paid',
    stripePaymentIntentId: input.stripePaymentIntentId,
    priority: 'normal',
    timeline: [{ status: 'pending', timestamp: now }],
    createdAt: now,
    updatedAt: now,
  };

  if (input.paymentMethod === 'wallet' && userId) {
    const user = db.users.find((u) => u.id === userId);
    if (!user || user.walletBalance < total) throw new Error('Insufficient wallet balance');
    user.walletBalance -= total;
  }

  db.orders.push(order);
  saveDatabase(db);
  return order;
}

export function getOrders(filters?: {
  userId?: string;
  status?: OrderStatus | OrderStatus[];
  type?: string;
  limit?: number;
}): Order[] {
  let orders = [...getDatabase().orders].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );
  if (filters?.userId) orders = orders.filter((o) => o.userId === filters.userId);
  if (filters?.status) {
    const statuses = Array.isArray(filters.status) ? filters.status : [filters.status];
    orders = orders.filter((o) => statuses.includes(o.status));
  }
  if (filters?.type) orders = orders.filter((o) => o.type === filters.type);
  if (filters?.limit) orders = orders.slice(0, filters.limit);
  return orders;
}

export function getOrderById(id: string): Order | undefined {
  return getDatabase().orders.find((o) => o.id === id);
}

export function updateOrderStatus(
  id: string,
  status: OrderStatus,
  note?: string,
): Order {
  const db = getDatabase();
  const order = db.orders.find((o) => o.id === id);
  if (!order) throw new Error('Order not found');
  order.status = status;
  order.updatedAt = new Date().toISOString();
  order.timeline.push({ status, timestamp: order.updatedAt, note });
  if (status === 'completed' || status === 'delivered') {
    order.paymentStatus = 'paid';
  }
  saveDatabase(db);
  return order;
}

export function assignWaiter(orderId: string, waiterId: string): Order {
  const db = getDatabase();
  const order = db.orders.find((o) => o.id === orderId);
  if (!order) throw new Error('Order not found');
  order.assignedWaiterId = waiterId;
  order.updatedAt = new Date().toISOString();
  saveDatabase(db);
  return order;
}

export function getIngredients(): Ingredient[] {
  return getDatabase().ingredients;
}

export function createIngredient(data: Omit<Ingredient, 'id'>): Ingredient {
  const db = getDatabase();
  const ingredient: Ingredient = { id: randomUUID(), ...data };
  db.ingredients.push(ingredient);
  saveDatabase(db);
  return ingredient;
}

export function updateIngredient(id: string, data: Partial<Ingredient>): Ingredient {
  const db = getDatabase();
  const idx = db.ingredients.findIndex((i) => i.id === id);
  if (idx === -1) throw new Error('Ingredient not found');
  db.ingredients[idx] = { ...db.ingredients[idx], ...data };
  saveDatabase(db);
  return db.ingredients[idx];
}

export function deleteIngredient(id: string): void {
  const db = getDatabase();
  db.ingredients = db.ingredients.filter((i) => i.id !== id);
  saveDatabase(db);
}

export function getCoupons(): Coupon[] {
  return getDatabase().coupons;
}

export function createCoupon(data: Omit<Coupon, 'id' | 'usedCount'>): Coupon {
  const db = getDatabase();
  const coupon: Coupon = { id: randomUUID(), usedCount: 0, ...data };
  db.coupons.push(coupon);
  saveDatabase(db);
  return coupon;
}

export function updateCoupon(id: string, data: Partial<Coupon>): Coupon {
  const db = getDatabase();
  const idx = db.coupons.findIndex((c) => c.id === id);
  if (idx === -1) throw new Error('Coupon not found');
  db.coupons[idx] = { ...db.coupons[idx], ...data };
  saveDatabase(db);
  return db.coupons[idx];
}

export function deleteCoupon(id: string): void {
  const db = getDatabase();
  db.coupons = db.coupons.filter((c) => c.id !== id);
  saveDatabase(db);
}

export function getAddresses(userId: string): Address[] {
  return getDatabase().addresses.filter((a) => a.userId === userId);
}

export function createAddress(userId: string, data: Omit<Address, 'id' | 'userId'>): Address {
  const db = getDatabase();
  if (data.isDefault) {
    db.addresses.filter((a) => a.userId === userId).forEach((a) => (a.isDefault = false));
  }
  const address: Address = { id: randomUUID(), userId, ...data };
  db.addresses.push(address);
  saveDatabase(db);
  return address;
}

export function deleteAddress(id: string, userId: string): void {
  const db = getDatabase();
  db.addresses = db.addresses.filter((a) => !(a.id === id && a.userId === userId));
  saveDatabase(db);
}

export function toggleFavorite(userId: string, itemId: string): string[] {
  const db = getDatabase();
  const user = db.users.find((u) => u.id === userId);
  if (!user) throw new Error('User not found');
  const idx = user.favoriteItemIds.indexOf(itemId);
  if (idx >= 0) user.favoriteItemIds.splice(idx, 1);
  else user.favoriteItemIds.push(itemId);
  user.updatedAt = new Date().toISOString();
  saveDatabase(db);
  return user.favoriteItemIds;
}

export function getAnalytics(): AnalyticsSummary {
  const db = getDatabase();
  const completedOrders = db.orders.filter(
    (o) => o.paymentStatus === 'paid' || o.status === 'completed',
  );
  const revenue = completedOrders.reduce((s, o) => s + o.total, 0);
  const customers = db.users.filter((u) => u.role === 'customer').length;
  const inventoryAlerts = db.ingredients.filter((i) => i.quantity <= i.minStock).length;

  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    return d.toISOString().split('T')[0];
  });

  const revenueTrend = last7Days.map((date) => ({
    date,
    revenue: completedOrders
      .filter((o) => o.createdAt.startsWith(date))
      .reduce((s, o) => s + o.total, 0),
  }));

  const ordersPerDay = last7Days.map((date) => ({
    date,
    count: db.orders.filter((o) => o.createdAt.startsWith(date)).length,
  }));

  const dishMap = new Map<string, { count: number; revenue: number }>();
  for (const order of completedOrders) {
    for (const item of order.items) {
      const existing = dishMap.get(item.name) ?? { count: 0, revenue: 0 };
      existing.count += item.quantity;
      existing.revenue += item.subtotal;
      dishMap.set(item.name, existing);
    }
  }
  const popularDishes = Array.from(dishMap.entries())
    .map(([name, data]) => ({ name, ...data }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  return {
    revenue,
    orders: db.orders.length,
    customers,
    inventoryAlerts,
    averageOrderValue: completedOrders.length ? Math.round(revenue / completedOrders.length) : 0,
    revenueTrend,
    ordersPerDay,
    popularDishes,
    customerRetention: [
      { month: 'Apr', returning: 45, new: 32 },
      { month: 'May', returning: 52, new: 28 },
      { month: 'Jun', returning: 61, new: 35 },
      { month: 'Jul', returning: 58, new: 41 },
    ],
  };
}

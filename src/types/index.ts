export type UserRole = 'customer' | 'waiter' | 'kitchen' | 'manager' | 'admin';

export type OrderType = 'dine-in' | 'takeaway' | 'delivery';

export type OrderStatus =
  | 'pending'
  | 'confirmed'
  | 'preparing'
  | 'ready'
  | 'out-for-delivery'
  | 'delivered'
  | 'completed'
  | 'cancelled';

export type PaymentMethod = 'card' | 'cash' | 'cod' | 'wallet';

export type PaymentStatus = 'pending' | 'paid' | 'failed' | 'refunded';

export interface User {
  id: string;
  email: string;
  passwordHash: string;
  firstName: string;
  lastName: string;
  phone?: string;
  role: UserRole;
  emailVerified: boolean;
  walletBalance: number;
  favoriteItemIds: string[];
  createdAt: string;
  updatedAt: string;
}

export interface Address {
  id: string;
  userId: string;
  label: string;
  line1: string;
  line2?: string;
  city: string;
  postcode: string;
  isDefault: boolean;
}

export interface MenuVariant {
  id: string;
  name: string;
  priceModifier: number;
}

export interface MenuAddon {
  id: string;
  name: string;
  price: number;
}

export interface MenuItem {
  id: string;
  categoryId: string;
  subcategoryId?: string;
  name: string;
  description: string;
  image: string;
  basePrice: number;
  sizes: MenuVariant[];
  addons: MenuAddon[];
  isAvailable: boolean;
  isPopular: boolean;
  isFeatured: boolean;
  prepTimeMinutes: number;
  tags: string[];
  discountPercent?: number;
}

export interface MenuCategory {
  id: string;
  name: string;
  description: string;
  image: string;
  sortOrder: number;
  subcategories: { id: string; name: string }[];
}

export interface CartItemSelection {
  menuItemId: string;
  quantity: number;
  sizeId?: string;
  addonIds: string[];
  notes?: string;
}

export interface OrderItem {
  id: string;
  menuItemId: string;
  name: string;
  quantity: number;
  unitPrice: number;
  sizeName?: string;
  addons: { name: string; price: number }[];
  notes?: string;
  subtotal: number;
}

export interface OrderTimelineEvent {
  status: OrderStatus;
  timestamp: string;
  note?: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  userId?: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  type: OrderType;
  status: OrderStatus;
  items: OrderItem[];
  subtotal: number;
  tax: number;
  deliveryFee: number;
  discount: number;
  total: number;
  couponCode?: string;
  tableNumber?: string;
  deliveryAddress?: Address;
  notes?: string;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  stripePaymentIntentId?: string;
  assignedWaiterId?: string;
  priority: 'normal' | 'high';
  timeline: OrderTimelineEvent[];
  createdAt: string;
  updatedAt: string;
}

export interface Ingredient {
  id: string;
  name: string;
  unit: string;
  quantity: number;
  minStock: number;
  expiryDate?: string;
  supplier?: string;
}

export interface Coupon {
  id: string;
  code: string;
  description: string;
  discountType: 'percentage' | 'fixed';
  discountValue: number;
  minOrderAmount: number;
  maxUses: number;
  usedCount: number;
  isActive: boolean;
  expiresAt?: string;
}

export interface SessionUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  emailVerified: boolean;
}

export interface AnalyticsSummary {
  revenue: number;
  orders: number;
  customers: number;
  inventoryAlerts: number;
  averageOrderValue: number;
  revenueTrend: { date: string; revenue: number }[];
  ordersPerDay: { date: string; count: number }[];
  popularDishes: { name: string; count: number; revenue: number }[];
  customerRetention: { month: string; returning: number; new: number }[];
}

export interface Database {
  users: User[];
  addresses: Address[];
  categories: MenuCategory[];
  menuItems: MenuItem[];
  orders: Order[];
  ingredients: Ingredient[];
  coupons: Coupon[];
}

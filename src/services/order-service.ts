import { createAdminClient } from '@/lib/supabase/admin';
import { mapCoupon, mapIngredient, mapOrder, mapSettings, mapTable } from '@/lib/mappers';
import type {
  Address,
  AnalyticsSummary,
  CartItemSelection,
  Coupon,
  Ingredient,
  Order,
  OrderStatus,
  RestaurantSettings,
  RestaurantTable,
} from '@/types';
import type { CheckoutInput } from '@/schemas';
import { getMenuItemById } from '@/services/menu-service';
import {
  assertStockForCart,
  deductInventoryForOrder,
  restoreInventoryForOrder,
} from '@/services/inventory-recipe-service';
import { unitKindFor } from '@/lib/inventory-units';

export async function getSettings(): Promise<RestaurantSettings> {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from('restaurant_settings')
    .select('*')
    .eq('id', 1)
    .maybeSingle();
  if (error) throw new Error(error.message);
  if (!data) {
    return {
      name: 'Savora',
      tagline: 'Authentic Pakistani Cuisine',
      email: 'hello@savora.pk',
      supportEmail: 'orders@savora.pk',
      phone: '+92 300 1234567',
      address: '12 Jinnah Avenue, Blue Area, Islamabad',
      currency: 'pkr',
      currencySymbol: 'Rs.',
      taxRate: 0.05,
      deliveryFee: 15000,
      freeDeliveryThreshold: 250000,
      openingHours: 'Mon–Sun: 11:00 AM – 11:00 PM',
      heroEyebrow: 'Premium Dining Experience',
      heroTitle: 'Taste the Extraordinary',
      heroSubtitle:
        'Order dine-in, takeaway, or delivery with real-time tracking and seamless payments.',
      featuredTitle: 'Featured Dishes',
      featuredSubtitle: "Chef's special selections",
    };
  }
  return mapSettings(data);
}

export async function updateSettings(
  patch: Partial<RestaurantSettings>,
): Promise<RestaurantSettings> {
  const supabase = createAdminClient();
  const payload: Record<string, unknown> = { updated_at: new Date().toISOString() };
  if (patch.name !== undefined) payload.name = patch.name;
  if (patch.tagline !== undefined) payload.tagline = patch.tagline;
  if (patch.email !== undefined) payload.email = patch.email;
  if (patch.supportEmail !== undefined) payload.support_email = patch.supportEmail;
  if (patch.phone !== undefined) payload.phone = patch.phone;
  if (patch.address !== undefined) payload.address = patch.address;
  if (patch.taxRate !== undefined) payload.tax_rate = patch.taxRate;
  if (patch.deliveryFee !== undefined) payload.delivery_fee = patch.deliveryFee;
  if (patch.freeDeliveryThreshold !== undefined)
    payload.free_delivery_threshold = patch.freeDeliveryThreshold;
  if (patch.openingHours !== undefined) payload.opening_hours = patch.openingHours;
  if (patch.currencySymbol !== undefined) payload.currency_symbol = patch.currencySymbol;
  if (patch.heroEyebrow !== undefined) payload.hero_eyebrow = patch.heroEyebrow;
  if (patch.heroTitle !== undefined) payload.hero_title = patch.heroTitle;
  if (patch.heroSubtitle !== undefined) payload.hero_subtitle = patch.heroSubtitle;
  if (patch.featuredTitle !== undefined) payload.featured_title = patch.featuredTitle;
  if (patch.featuredSubtitle !== undefined) payload.featured_subtitle = patch.featuredSubtitle;

  const { data, error } = await supabase
    .from('restaurant_settings')
    .update(payload)
    .eq('id', 1)
    .select('*')
    .single();
  if (error) throw new Error(error.message);
  return mapSettings(data);
}

async function buildLineItems(items: CartItemSelection[]) {
  const lines = [];
  let subtotal = 0;
  for (const sel of items) {
    const menuItem = await getMenuItemById(sel.menuItemId);
    if (!menuItem || !menuItem.isAvailable) {
      throw new Error(`Menu item unavailable: ${sel.menuItemId}`);
    }
    const size = menuItem.sizes.find((s) => s.id === sel.sizeId);
    const addons = menuItem.addons.filter((a) => sel.addonIds.includes(a.id));
    let unit = menuItem.basePrice + (size?.priceModifier ?? 0) + addons.reduce((s, a) => s + a.price, 0);
    if (menuItem.discountPercent) {
      unit = Math.round(unit * (1 - menuItem.discountPercent / 100));
    }
    const lineSubtotal = unit * sel.quantity;
    subtotal += lineSubtotal;
    lines.push({
      menu_item_id: menuItem.id,
      name: menuItem.name,
      quantity: sel.quantity,
      unit_price: unit,
      size_name: size?.name ?? null,
      addons: addons.map((a) => ({ name: a.name, price: a.price })),
      notes: sel.notes ?? null,
      subtotal: lineSubtotal,
    });
  }
  return { lines, subtotal };
}

export async function validateCoupon(code: string, subtotal: number): Promise<Coupon | null> {
  const supabase = createAdminClient();
  const { data } = await supabase
    .from('coupons')
    .select('*')
    .eq('code', code.toUpperCase())
    .eq('is_active', true)
    .maybeSingle();
  if (!data) return null;
  const coupon = mapCoupon(data);
  if (coupon.expiresAt && new Date(coupon.expiresAt) < new Date()) return null;
  if (coupon.usedCount >= coupon.maxUses) return null;
  if (subtotal < coupon.minOrderAmount) return null;
  return coupon;
}

function computeDiscount(coupon: Coupon | null, subtotal: number): number {
  if (!coupon) return 0;
  if (coupon.discountType === 'percentage') {
    return Math.round(subtotal * (coupon.discountValue / 100));
  }
  return Math.min(coupon.discountValue, subtotal);
}

export async function createOrder(
  input: CheckoutInput,
  userId?: string,
): Promise<Order> {
  const supabase = createAdminClient();
  const settings = await getSettings();
  // Block checkout when recipe ingredients are short for ordered quantities
  await assertStockForCart(
    input.items.map((i) => ({ menuItemId: i.menuItemId, quantity: i.quantity })),
  );
  const { lines, subtotal } = await buildLineItems(input.items);

  let coupon: Coupon | null = null;
  if (input.couponCode) {
    coupon = await validateCoupon(input.couponCode, subtotal);
    if (!coupon) throw new Error('Invalid or expired coupon');
  }
  const discount = computeDiscount(coupon, subtotal);
  const taxable = Math.max(0, subtotal - discount);
  const tax = Math.round(taxable * settings.taxRate);
  let deliveryFee = 0;
  if (input.type === 'delivery') {
    deliveryFee =
      taxable >= settings.freeDeliveryThreshold ? 0 : settings.deliveryFee;
  }
  const total = taxable + tax + deliveryFee;

  const { data: orderNumberData } = await supabase.rpc('next_order_number');
  const orderNumber =
    typeof orderNumberData === 'string' && orderNumberData
      ? orderNumberData
      : `SV${Date.now().toString().slice(-4)}`;

  let deliveryAddress: Address | null = input.deliveryAddress
    ? {
        id: 'temp',
        userId: userId ?? '',
        label: input.deliveryAddress.label,
        line1: input.deliveryAddress.line1,
        line2: input.deliveryAddress.line2,
        city: input.deliveryAddress.city,
        postcode: input.deliveryAddress.postcode,
        isDefault: input.deliveryAddress.isDefault ?? false,
      }
    : null;
  if (input.addressId && userId) {
    const { data: addr } = await supabase
      .from('addresses')
      .select('*')
      .eq('id', input.addressId)
      .eq('user_id', userId)
      .maybeSingle();
    if (addr) {
      deliveryAddress = {
        id: addr.id,
        userId: addr.user_id,
        label: addr.label,
        line1: addr.line1,
        line2: addr.line2 ?? undefined,
        city: addr.city,
        postcode: addr.postcode,
        isDefault: addr.is_default,
      };
    }
  }

  if (input.type === 'delivery' && !deliveryAddress) {
    throw new Error('Delivery address is required');
  }

  const paymentStatus = input.paymentMethod === 'card' ? 'paid' : 'pending';

  const { data: orderRow, error: orderError } = await supabase
    .from('orders')
    .insert({
      order_number: orderNumber,
      user_id: userId ?? null,
      customer_name: input.customerName,
      customer_email: input.customerEmail,
      customer_phone: input.customerPhone,
      type: input.type,
      status: 'pending',
      subtotal,
      tax,
      delivery_fee: deliveryFee,
      discount,
      total,
      coupon_code: coupon?.code ?? null,
      table_number: input.tableNumber ?? null,
      delivery_address: deliveryAddress,
      notes: input.notes ?? null,
      payment_method: input.paymentMethod,
      payment_status: paymentStatus,
      stripe_payment_intent_id: input.stripePaymentIntentId ?? null,
      priority: 'normal',
    })
    .select('*')
    .single();

  if (orderError || !orderRow) throw new Error(orderError?.message ?? 'Failed to create order');

  const { data: itemRows, error: itemsError } = await supabase
    .from('order_items')
    .insert(lines.map((l) => ({ ...l, order_id: orderRow.id })))
    .select('*');
  if (itemsError) throw new Error(itemsError.message);

  await supabase.from('order_status_events').insert({
    order_id: orderRow.id,
    status: 'pending',
    note: 'Order placed',
    created_by: userId ?? null,
  });

  if (coupon) {
    await supabase
      .from('coupons')
      .update({ used_count: coupon.usedCount + 1 })
      .eq('id', coupon.id);
    await supabase.from('coupon_redemptions').insert({
      coupon_id: coupon.id,
      order_id: orderRow.id,
      user_id: userId ?? null,
    });
  }

  if (input.type === 'dine-in' && input.tableNumber) {
    const num = Number(input.tableNumber);
    if (!Number.isNaN(num)) {
      await supabase
        .from('restaurant_tables')
        .update({ status: 'occupied', current_order_id: orderRow.id })
        .eq('number', num);
    }
  }

  const { data: events } = await supabase
    .from('order_status_events')
    .select('*')
    .eq('order_id', orderRow.id)
    .order('created_at');

  return mapOrder(orderRow, itemRows ?? [], events ?? []);
}

export async function getOrders(filters?: {
  userId?: string;
  status?: OrderStatus | OrderStatus[];
  limit?: number;
}): Promise<Order[]> {
  const supabase = createAdminClient();
  let query = supabase.from('orders').select('*').order('created_at', { ascending: false });
  if (filters?.userId) query = query.eq('user_id', filters.userId);
  if (filters?.status) {
    if (Array.isArray(filters.status)) query = query.in('status', filters.status);
    else query = query.eq('status', filters.status);
  }
  if (filters?.limit) query = query.limit(filters.limit);

  const { data: orders, error } = await query;
  if (error) throw new Error(error.message);
  if (!orders?.length) return [];

  const ids = orders.map((o) => o.id);
  const [{ data: items }, { data: events }] = await Promise.all([
    supabase.from('order_items').select('*').in('order_id', ids),
    supabase.from('order_status_events').select('*').in('order_id', ids).order('created_at'),
  ]);

  return orders.map((o) =>
    mapOrder(
      o,
      (items ?? []).filter((i) => i.order_id === o.id),
      (events ?? []).filter((e) => e.order_id === o.id),
    ),
  );
}

export async function getOrderById(id: string): Promise<Order | null> {
  const supabase = createAdminClient();
  const { data: order, error } = await supabase.from('orders').select('*').eq('id', id).maybeSingle();
  if (error) throw new Error(error.message);
  if (!order) return null;
  const [{ data: items }, { data: events }] = await Promise.all([
    supabase.from('order_items').select('*').eq('order_id', id),
    supabase.from('order_status_events').select('*').eq('order_id', id).order('created_at'),
  ]);
  return mapOrder(order, items ?? [], events ?? []);
}

export async function updateOrderStatus(
  id: string,
  status: OrderStatus,
  note?: string,
  actorId?: string,
): Promise<Order> {
  const supabase = createAdminClient();

  // Deduct recipe inventory when kitchen starts / order is confirmed
  if (status === 'confirmed' || status === 'preparing') {
    await deductInventoryForOrder(id);
  }
  // Restore stock if cancelled after deduction
  if (status === 'cancelled') {
    await restoreInventoryForOrder(id);
  }

  const { data: order, error } = await supabase
    .from('orders')
    .update({ status })
    .eq('id', id)
    .select('*')
    .single();
  if (error) throw new Error(error.message);

  await supabase.from('order_status_events').insert({
    order_id: id,
    status,
    note: note ?? null,
    created_by: actorId ?? null,
  });

  if (status === 'completed' || status === 'cancelled') {
    await supabase
      .from('restaurant_tables')
      .update({ status: 'available', current_order_id: null })
      .eq('current_order_id', id);
  }

  return (await getOrderById(id))!;
}

export async function getIngredients(): Promise<Ingredient[]> {
  const supabase = createAdminClient();
  const { data, error } = await supabase.from('ingredients').select('*').order('name');
  if (error) throw new Error(error.message);
  return (data ?? []).map(mapIngredient);
}

export async function createIngredient(
  input: Omit<Ingredient, 'id'>,
): Promise<Ingredient> {
  const supabase = createAdminClient();
  const base = {
    name: input.name,
    unit: input.unit,
    quantity: input.quantity,
    min_stock: input.minStock,
    expiry_date: input.expiryDate ?? null,
    supplier: input.supplier ?? null,
  };
  let { data, error } = await supabase
    .from('ingredients')
    .insert({
      ...base,
      unit_kind: input.unitKind ?? unitKindFor(input.unit),
    })
    .select('*')
    .single();
  // Pre-migration DBs may lack unit_kind — still allow create
  if (error?.message?.includes('unit_kind')) {
    ({ data, error } = await supabase.from('ingredients').insert(base).select('*').single());
  }
  if (error) throw new Error(error.message);
  return mapIngredient(data!);
}

export async function updateIngredient(
  id: string,
  patch: Partial<Ingredient>,
): Promise<Ingredient> {
  const supabase = createAdminClient();
  const payload: Record<string, unknown> = {};
  if (patch.name !== undefined) payload.name = patch.name;
  if (patch.unit !== undefined) {
    payload.unit = patch.unit;
    payload.unit_kind = patch.unitKind ?? unitKindFor(patch.unit);
  }
  if (patch.unitKind !== undefined) payload.unit_kind = patch.unitKind;
  if (patch.quantity !== undefined) payload.quantity = patch.quantity;
  if (patch.minStock !== undefined) payload.min_stock = patch.minStock;
  if (patch.expiryDate !== undefined) payload.expiry_date = patch.expiryDate;
  if (patch.supplier !== undefined) payload.supplier = patch.supplier;

  const { data, error } = await supabase
    .from('ingredients')
    .update(payload)
    .eq('id', id)
    .select('*')
    .single();
  if (error) throw new Error(error.message);
  return mapIngredient(data);
}

export async function deleteIngredient(id: string): Promise<void> {
  const supabase = createAdminClient();
  const { error } = await supabase.from('ingredients').delete().eq('id', id);
  if (error) throw new Error(error.message);
}

export async function getCoupons(): Promise<Coupon[]> {
  const supabase = createAdminClient();
  const { data, error } = await supabase.from('coupons').select('*').order('code');
  if (error) throw new Error(error.message);
  return (data ?? []).map(mapCoupon);
}

export async function createCoupon(input: Omit<Coupon, 'id' | 'usedCount'>): Promise<Coupon> {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from('coupons')
    .insert({
      code: input.code.toUpperCase(),
      description: input.description,
      discount_type: input.discountType,
      discount_value: input.discountValue,
      min_order_amount: input.minOrderAmount,
      max_uses: input.maxUses,
      used_count: 0,
      is_active: input.isActive,
      expires_at: input.expiresAt ?? null,
    })
    .select('*')
    .single();
  if (error) throw new Error(error.message);
  return mapCoupon(data);
}

export async function updateCoupon(id: string, patch: Partial<Coupon>): Promise<Coupon> {
  const supabase = createAdminClient();
  const payload: Record<string, unknown> = {};
  if (patch.code !== undefined) payload.code = patch.code.toUpperCase();
  if (patch.description !== undefined) payload.description = patch.description;
  if (patch.discountType !== undefined) payload.discount_type = patch.discountType;
  if (patch.discountValue !== undefined) payload.discount_value = patch.discountValue;
  if (patch.minOrderAmount !== undefined) payload.min_order_amount = patch.minOrderAmount;
  if (patch.maxUses !== undefined) payload.max_uses = patch.maxUses;
  if (patch.isActive !== undefined) payload.is_active = patch.isActive;
  if (patch.expiresAt !== undefined) payload.expires_at = patch.expiresAt;

  const { data, error } = await supabase
    .from('coupons')
    .update(payload)
    .eq('id', id)
    .select('*')
    .single();
  if (error) throw new Error(error.message);
  return mapCoupon(data);
}

export async function deleteCoupon(id: string): Promise<void> {
  const supabase = createAdminClient();
  const { error } = await supabase.from('coupons').delete().eq('id', id);
  if (error) throw new Error(error.message);
}

export async function getTables(): Promise<RestaurantTable[]> {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from('restaurant_tables')
    .select('*')
    .order('number', { ascending: true });
  if (error) throw new Error(error.message);
  return (data ?? []).map(mapTable);
}

export async function updateTable(
  id: string,
  patch: Partial<Pick<RestaurantTable, 'status' | 'seats' | 'currentOrderId'>>,
): Promise<RestaurantTable> {
  const supabase = createAdminClient();
  const payload: Record<string, unknown> = { updated_at: new Date().toISOString() };
  if (patch.status !== undefined) payload.status = patch.status;
  if (patch.seats !== undefined) payload.seats = patch.seats;
  if (patch.currentOrderId !== undefined) payload.current_order_id = patch.currentOrderId;

  const { data, error } = await supabase
    .from('restaurant_tables')
    .update(payload)
    .eq('id', id)
    .select('*')
    .single();
  if (error) throw new Error(error.message);
  return mapTable(data);
}

export async function getAnalytics(): Promise<AnalyticsSummary> {
  const supabase = createAdminClient();
  const [{ data: orders }, { data: ingredients }, { count: customerCount }] = await Promise.all([
    supabase.from('orders').select('*'),
    supabase.from('ingredients').select('*'),
    supabase
      .from('profiles')
      .select('*', { count: 'exact', head: true })
      .eq('role', 'customer'),
  ]);

  const list = orders ?? [];
  const paid = list.filter((o) => o.payment_status === 'paid' || o.status === 'completed');
  const revenue = paid.reduce((s, o) => s + o.total, 0);
  const alerts = (ingredients ?? []).filter((i) => Number(i.quantity) < Number(i.min_stock)).length;

  const days: AnalyticsSummary['revenueTrend'] = [];
  const ordersPerDay: AnalyticsSummary['ordersPerDay'] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    const dayOrders = list.filter((o) => o.created_at.slice(0, 10) === key);
    days.push({
      date: key,
      revenue: dayOrders.reduce((s, o) => s + o.total, 0),
    });
    ordersPerDay.push({ date: key, count: dayOrders.length });
  }

  const dishMap = new Map<string, { count: number; revenue: number }>();
  const orderIds = list.map((o) => o.id);
  if (orderIds.length) {
    const { data: items } = await supabase.from('order_items').select('*').in('order_id', orderIds);
    for (const item of items ?? []) {
      const cur = dishMap.get(item.name) ?? { count: 0, revenue: 0 };
      cur.count += item.quantity;
      cur.revenue += item.subtotal;
      dishMap.set(item.name, cur);
    }
  }
  const popularDishes = [...dishMap.entries()]
    .map(([name, v]) => ({ name, ...v }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 8);

  // Retention derived from order history (real, not mock)
  const byMonth = new Map<string, { users: Set<string>; emails: Set<string> }>();
  for (const o of list) {
    const month = o.created_at.slice(0, 7);
    const bucket = byMonth.get(month) ?? { users: new Set(), emails: new Set() };
    if (o.user_id) bucket.users.add(o.user_id);
    else bucket.emails.add(o.customer_email);
    byMonth.set(month, bucket);
  }
  const months = [...byMonth.keys()].sort().slice(-4);
  const seen = new Set<string>();
  const customerRetention = months.map((month) => {
    const bucket = byMonth.get(month)!;
    const ids = [...bucket.users, ...bucket.emails];
    let returning = 0;
    let neu = 0;
    for (const id of ids) {
      if (seen.has(id)) returning++;
      else {
        neu++;
        seen.add(id);
      }
    }
    return { month, returning, new: neu };
  });

  return {
    revenue,
    orders: list.length,
    customers: customerCount ?? 0,
    inventoryAlerts: alerts,
    averageOrderValue: list.length ? Math.round(revenue / Math.max(paid.length, 1)) : 0,
    revenueTrend: days,
    ordersPerDay,
    popularDishes,
    customerRetention,
  };
}

export async function getUserAddresses(userId: string): Promise<Address[]> {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from('addresses')
    .select('*')
    .eq('user_id', userId)
    .order('is_default', { ascending: false });
  if (error) throw new Error(error.message);
  return (data ?? []).map((row) => ({
    id: row.id,
    userId: row.user_id,
    label: row.label,
    line1: row.line1,
    line2: row.line2 ?? undefined,
    city: row.city,
    postcode: row.postcode,
    isDefault: row.is_default,
  }));
}

export async function createAddress(
  userId: string,
  input: Omit<Address, 'id' | 'userId'>,
): Promise<Address> {
  const supabase = createAdminClient();
  if (input.isDefault) {
    await supabase.from('addresses').update({ is_default: false }).eq('user_id', userId);
  }
  const { data, error } = await supabase
    .from('addresses')
    .insert({
      user_id: userId,
      label: input.label,
      line1: input.line1,
      line2: input.line2 ?? null,
      city: input.city,
      postcode: input.postcode,
      is_default: input.isDefault,
    })
    .select('*')
    .single();
  if (error) throw new Error(error.message);
  return {
    id: data.id,
    userId: data.user_id,
    label: data.label,
    line1: data.line1,
    line2: data.line2 ?? undefined,
    city: data.city,
    postcode: data.postcode,
    isDefault: data.is_default,
  };
}

export async function deleteAddress(userId: string, id: string): Promise<void> {
  const supabase = createAdminClient();
  const { error } = await supabase.from('addresses').delete().eq('id', id).eq('user_id', userId);
  if (error) throw new Error(error.message);
}

export async function getFavoriteIds(userId: string): Promise<string[]> {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from('favorites')
    .select('menu_item_id')
    .eq('user_id', userId);
  if (error) throw new Error(error.message);
  return (data ?? []).map((r) => r.menu_item_id);
}

export async function toggleFavorite(userId: string, menuItemId: string): Promise<string[]> {
  const supabase = createAdminClient();
  const { data: existing } = await supabase
    .from('favorites')
    .select('*')
    .eq('user_id', userId)
    .eq('menu_item_id', menuItemId)
    .maybeSingle();
  if (existing) {
    await supabase
      .from('favorites')
      .delete()
      .eq('user_id', userId)
      .eq('menu_item_id', menuItemId);
  } else {
    await supabase.from('favorites').insert({ user_id: userId, menu_item_id: menuItemId });
  }
  return getFavoriteIds(userId);
}

export async function createContactMessage(input: {
  name: string;
  email: string;
  subject: string;
  message: string;
}) {
  const supabase = createAdminClient();
  const { error } = await supabase.from('contact_messages').insert(input);
  if (error) throw new Error(error.message);
}

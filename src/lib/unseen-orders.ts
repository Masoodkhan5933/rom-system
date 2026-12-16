import type { Order, UserRole } from '@/types';

export type UnseenBucket =
  | 'payments'
  | 'delivery'
  | 'waiterPending'
  | 'waiterReady'
  | 'kitchen'
  | 'orders'
  | 'customer';

export const EMPTY_UNSEEN: Record<UnseenBucket, number> = {
  payments: 0,
  delivery: 0,
  waiterPending: 0,
  waiterReady: 0,
  kitchen: 0,
  orders: 0,
  customer: 0,
};

type SeenFile = {
  boot: Array<'orders' | 'customer'>;
  seen: Partial<Record<'orders' | 'customer', Record<string, string>>>;
};

function storageKey(userId: string) {
  return `savora-unseen:${userId}`;
}

function readFile(userId: string): SeenFile {
  if (typeof window === 'undefined') return { boot: [], seen: {} };
  try {
    const raw = localStorage.getItem(storageKey(userId));
    if (!raw) return { boot: [], seen: {} };
    const parsed = JSON.parse(raw) as SeenFile;
    return {
      boot: Array.isArray(parsed.boot) ? parsed.boot : [],
      seen: parsed.seen && typeof parsed.seen === 'object' ? parsed.seen : {},
    };
  } catch {
    return { boot: [], seen: {} };
  }
}

function writeFile(userId: string, file: SeenFile) {
  localStorage.setItem(storageKey(userId), JSON.stringify(file));
}

/** Work still waiting. These stay visible until the order leaves that step. */
export function queueCounts(orders: Order[]): Pick<
  Record<UnseenBucket, number>,
  'payments' | 'delivery' | 'waiterPending' | 'waiterReady' | 'kitchen'
> {
  return {
    payments: orders.filter((order) => order.paymentStatus === 'pending' && order.status !== 'cancelled').length,
    delivery: orders.filter((order) => order.type === 'delivery' && (order.status === 'pending' || order.status === 'ready')).length,
    waiterPending: orders.filter((order) => order.type !== 'delivery' && order.status === 'pending').length,
    waiterReady: orders.filter((order) => order.type !== 'delivery' && order.status === 'ready').length,
    kitchen: orders.filter((order) => order.status === 'confirmed').length,
  };
}

function trackSignature(order: Order, bucket: 'orders' | 'customer') {
  if (bucket === 'orders' && order.status === 'cancelled') return null;
  return `${order.status}:${order.paymentStatus}`;
}

function viewingTracked(bucket: 'orders' | 'customer', pathname: string) {
  if (bucket === 'orders') return pathname === '/admin/orders' || pathname.startsWith('/admin/orders/');
  return pathname === '/dashboard/orders' || pathname.startsWith('/orders/');
}

function unseenTracked(
  file: SeenFile,
  bucket: 'orders' | 'customer',
  pathname: string,
  orders: Order[],
) {
  const current: Record<string, string> = {};
  for (const order of orders) {
    const sig = trackSignature(order, bucket);
    if (sig) current[order.id] = sig;
  }

  const previous = file.seen[bucket] ?? {};
  if (!file.boot.includes(bucket)) {
    file.seen[bucket] = current;
    file.boot.push(bucket);
    return 0;
  }

  if (viewingTracked(bucket, pathname) && bucket === 'customer' && pathname.startsWith('/orders/')) {
    const id = pathname.split('/')[2];
    const next = { ...previous };
    if (id && current[id]) next[id] = current[id];
    file.seen[bucket] = next;
  } else if (viewingTracked(bucket, pathname)) {
    file.seen[bucket] = current;
  }

  const seen = file.seen[bucket] ?? {};
  return Object.entries(current).filter(([id, sig]) => seen[id] !== sig).length;
}

const TRACKED: Partial<Record<UserRole, Array<'orders' | 'customer'>>> = {
  admin: ['orders'],
  manager: ['orders'],
  superadmin: ['orders'],
  customer: ['customer'],
};

/** Queue sizes plus unseen order updates for admin and customers. */
export function syncUnseenCounts(
  userId: string,
  role: UserRole,
  pathname: string,
  orders: Order[],
): Record<UnseenBucket, number> {
  const counts: Record<UnseenBucket, number> = { ...EMPTY_UNSEEN, ...queueCounts(orders) };
  const tracked = TRACKED[role] ?? [];
  if (tracked.length === 0) return counts;

  const file = readFile(userId);
  for (const bucket of tracked) {
    counts[bucket] = unseenTracked(file, bucket, pathname, orders);
  }
  writeFile(userId, file);
  return counts;
}

'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { PageHeader } from '@/components/shared/PageHeader';
import { EmptyState } from '@/components/shared/EmptyState';
import { Badge } from '@/components/ui/badge';
import { ClipboardList } from 'lucide-react';
import { formatPrice } from '@/lib/config';
import type { Order } from '@/types';

export default function CustomerOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);

  useEffect(() => {
    fetch('/api/orders')
      .then((r) => r.json())
      .then((data) => setOrders(data.orders ?? []));
  }, []);

  return (
    <DashboardLayout role="customer">
      <PageHeader title="Order History" description="View and track all your orders" />

      {orders.length === 0 ? (
        <EmptyState icon={ClipboardList} title="No orders yet" description="Place your first order from the menu." actionLabel="Browse Menu" onAction={() => window.location.href = '/dashboard'} />
      ) : (
        <div className="space-y-3">
          {orders.map((order) => (
            <Link key={order.id} href={`/orders/${order.id}`} className="flex items-center justify-between rounded-2xl border border-white/10 bg-card/60 p-5 backdrop-blur-sm transition-all hover:shadow-lg">
              <div>
                <p className="font-semibold">{order.orderNumber}</p>
                <p className="text-sm text-muted-foreground">{order.type} · {new Date(order.createdAt).toLocaleString()}</p>
              </div>
              <div className="text-right">
                <Badge>{order.status}</Badge>
                <p className="mt-1 text-xs capitalize text-muted-foreground">{order.paymentStatus}</p>
                <p className="mt-1 font-bold">{formatPrice(order.total)}</p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}

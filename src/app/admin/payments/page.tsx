'use client';

import { useEffect, useState } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { PageHeader } from '@/components/shared/PageHeader';
import { Badge } from '@/components/ui/badge';
import { formatPrice } from '@/lib/config';
import type { Order } from '@/types';

export default function AdminPaymentsPage() {
  const [orders, setOrders] = useState<Order[]>([]);

  useEffect(() => {
    fetch('/api/orders').then((r) => r.json()).then((d) => setOrders(d.orders ?? []));
  }, []);

  const paid = orders.filter((o) => o.paymentStatus === 'paid');
  const totalRevenue = paid.reduce((s, o) => s + o.total, 0);

  return (
    <DashboardLayout role="admin">
      <PageHeader title="Payments" description="Payment tracking and transaction history" />
      <div className="mb-6 rounded-2xl border border-white/10 bg-gradient-to-r from-violet-600/10 to-indigo-600/10 p-6">
        <p className="text-sm text-muted-foreground">Total Revenue</p>
        <p className="text-3xl font-bold">{formatPrice(totalRevenue)}</p>
        <p className="text-sm text-muted-foreground">{paid.length} paid transactions</p>
      </div>
      <div className="space-y-2">
        {orders.map((order) => (
          <div key={order.id} className="flex items-center justify-between rounded-xl border border-white/10 bg-card/60 p-4">
            <div>
              <p className="font-medium">{order.orderNumber}</p>
              <p className="text-sm text-muted-foreground capitalize">{order.paymentMethod}</p>
            </div>
            <div className="text-right">
              <Badge variant={order.paymentStatus === 'paid' ? 'default' : 'secondary'}>{order.paymentStatus}</Badge>
              <p className="mt-1 font-bold">{formatPrice(order.total)}</p>
            </div>
          </div>
        ))}
      </div>
    </DashboardLayout>
  );
}

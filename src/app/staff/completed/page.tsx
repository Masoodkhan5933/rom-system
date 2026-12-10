'use client';

import { useEffect, useState } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { PageHeader } from '@/components/shared/PageHeader';
import { Badge } from '@/components/ui/badge';
import { formatPrice } from '@/lib/config';
import { PrintReceiptButton } from '@/features/orders/PrintReceiptButton';
import type { Order } from '@/types';

export default function StaffCompletedPage() {
  const [orders, setOrders] = useState<Order[]>([]);

  useEffect(() => {
    fetch('/api/orders?status=completed,delivered')
      .then((r) => r.json())
      .then((d) => setOrders(d.orders ?? []));
  }, []);

  return (
    <DashboardLayout role="waiter">
      <PageHeader title="Completed Orders" description="Recently completed orders" />
      <div className="space-y-3">
        {orders.map((order) => (
          <div key={order.id} className="flex items-center justify-between rounded-xl border border-white/10 bg-card/60 p-4">
            <div>
              <p className="font-medium">{order.orderNumber}</p>
              <p className="text-sm text-muted-foreground">{new Date(order.createdAt).toLocaleString()}</p>
            </div>
            <div className="flex items-center gap-3 text-right">
              <PrintReceiptButton order={order} />
              <div>
                <Badge>{order.status}</Badge>
                <p className="mt-1 font-bold">{formatPrice(order.total)}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </DashboardLayout>
  );
}

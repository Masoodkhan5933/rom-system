'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { PageHeader } from '@/components/shared/PageHeader';
import { Badge } from '@/components/ui/badge';
import { PrintReceiptButton } from '@/features/orders/PrintReceiptButton';
import { formatPrice } from '@/lib/config';
import type { Order } from '@/types';

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);

  useEffect(() => {
    fetch('/api/orders').then((r) => r.json()).then((d) => setOrders(d.orders ?? []));
  }, []);

  return (
    <DashboardLayout role="admin">
      <PageHeader title="All Orders" description="Complete order management" />
      <div className="overflow-x-auto rounded-2xl border border-white/10 bg-card/60 backdrop-blur-sm">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border/50 text-left text-muted-foreground">
              <th className="p-4">Order</th>
              <th className="p-4">Customer</th>
              <th className="p-4">Type</th>
              <th className="p-4">Status</th>
              <th className="p-4">Payment</th>
              <th className="p-4 text-right">Total</th>
              <th className="p-4" />
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => (
              <tr key={order.id} className="border-b border-border/30 hover:bg-muted/30">
                <td className="p-4 font-medium">
                  <Link href={`/admin/orders/${order.id}`} className="text-violet-700 hover:underline dark:text-violet-300">
                    {order.orderNumber}
                  </Link>
                </td>
                <td className="p-4">{order.customerName}</td>
                <td className="p-4 capitalize">{order.type}</td>
                <td className="p-4"><Badge>{order.status}</Badge></td>
                <td className="p-4 capitalize">{order.paymentMethod} · {order.paymentStatus}</td>
                <td className="p-4 text-right font-medium">{formatPrice(order.total)}</td>
                <td className="p-4 text-right"><PrintReceiptButton order={order} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </DashboardLayout>
  );
}

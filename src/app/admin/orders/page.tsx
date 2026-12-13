'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { PageHeader } from '@/components/shared/PageHeader';
import { Badge } from '@/components/ui/badge';
import { PrintReceiptButton } from '@/features/orders/PrintReceiptButton';
import { formatPrice } from '@/lib/config';
import type { Order, Restaurant } from '@/types';
import { useAuth } from '@/contexts/auth-context';

export default function AdminOrdersPage() {
  const { user } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [restaurantFilter, setRestaurantFilter] = useState('');
  const viewOnly = user?.role === 'superadmin';

  useEffect(() => {
    if (!viewOnly) return;
    fetch('/api/restaurants')
      .then((r) => r.json())
      .then((d) => setRestaurants(d.restaurants ?? []));
  }, [viewOnly]);

  useEffect(() => {
    const params = new URLSearchParams();
    if (viewOnly && restaurantFilter) params.set('restaurantId', restaurantFilter);
    fetch(`/api/orders?${params}`)
      .then((r) => r.json())
      .then((d) => setOrders(d.orders ?? []));
  }, [viewOnly, restaurantFilter]);

  return (
    <DashboardLayout role="admin">
      <PageHeader
        title="All Orders"
        description={viewOnly ? 'Orders from every restaurant. Filter to look at one.' : 'Complete order management'}
      />
      {viewOnly && (
        <div className="mb-6">
          <label className="mb-1 block text-sm font-medium" htmlFor="orders-restaurant">
            Restaurant
          </label>
          <select
            id="orders-restaurant"
            className="h-10 w-full max-w-xs rounded-lg border border-input bg-transparent px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
            value={restaurantFilter}
            onChange={(e) => setRestaurantFilter(e.target.value)}
          >
            <option value="">All restaurants</option>
            {restaurants.map((restaurant) => (
              <option key={restaurant.id} value={restaurant.id}>
                {restaurant.name}
              </option>
            ))}
          </select>
        </div>
      )}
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

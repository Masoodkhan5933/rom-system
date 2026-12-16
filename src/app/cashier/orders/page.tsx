'use client';

import { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { PageHeader } from '@/components/shared/PageHeader';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { formatPrice } from '@/lib/config';
import { OrderPriceBreakdown } from '@/features/orders/OrderPriceBreakdown';
import type { Order } from '@/types';

export default function CashierOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);

  const load = useCallback(() => {
    fetch('/api/orders')
      .then((r) => r.json())
      .then((data) => setOrders(data.orders ?? []));
  }, []);

  useEffect(() => {
    load();
    const interval = setInterval(load, 10000);
    return () => clearInterval(interval);
  }, [load]);

  const update = async (orderId: string, status: 'confirmed' | 'cancelled' | 'completed') => {
    const res = await fetch(`/api/orders/${orderId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok) {
      toast.success(
        status === 'confirmed'
          ? 'Delivery sent to the kitchen'
          : status === 'completed'
            ? 'Delivery marked sent'
            : 'Delivery cancelled',
      );
      load();
    } else {
      toast.error(data.error ?? 'Could not update the delivery');
    }
  };

  const incoming = orders.filter((order) => order.type === 'delivery' && order.status === 'pending');
  const ready = orders.filter((order) => order.type === 'delivery' && order.status === 'ready');

  return (
    <DashboardLayout role="cashier">
      <PageHeader
        title="Orders"
        description="Accept delivery orders here. They go to the kitchen only after you accept them. Dine-in and takeaway stay with the waiter."
      />

      <h2 className="mb-3 text-lg font-semibold">Waiting to accept ({incoming.length})</h2>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {incoming.map((order) => (
          <Card key={order.id} className="border-white/10 bg-card/60 backdrop-blur-sm">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between gap-2">
                <CardTitle className="text-lg">{order.orderNumber}</CardTitle>
                <Badge>Delivery</Badge>
              </div>
              <p className="text-sm text-muted-foreground">
                {order.customerName}
                {order.deliveryAddress ? ` · ${order.deliveryAddress.line1}, ${order.deliveryAddress.city}` : ''}
              </p>
            </CardHeader>
            <CardContent className="space-y-3">
              {order.items.map((item) => (
                <div key={item.id} className="flex justify-between text-sm">
                  <span>{item.quantity}x {item.name}</span>
                  <span>{formatPrice(item.subtotal)}</span>
                </div>
              ))}
              <OrderPriceBreakdown
                subtotal={order.subtotal}
                tax={order.tax}
                deliveryFee={order.deliveryFee}
                discount={order.discount}
                total={order.total}
                couponCode={order.couponCode}
              />
              <Button className="w-full bg-gradient-to-r from-violet-600 to-indigo-600" onClick={() => update(order.id, 'confirmed')}>
                Accept and send to kitchen
              </Button>
              <Button variant="outline" className="w-full" onClick={() => update(order.id, 'cancelled')}>
                Cancel order
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
      {incoming.length === 0 && (
        <p className="py-10 text-center text-muted-foreground">No delivery orders waiting to be accepted.</p>
      )}

      <h2 className="mb-3 mt-10 text-lg font-semibold">Ready to send ({ready.length})</h2>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {ready.map((order) => (
          <Card key={order.id} className="border-white/10 bg-card/60 backdrop-blur-sm">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">{order.orderNumber}</CardTitle>
              <p className="text-sm text-muted-foreground">{order.customerName}</p>
            </CardHeader>
            <CardContent>
              <Button className="w-full" onClick={() => update(order.id, 'completed')}>
                Mark sent to customer
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
      {ready.length === 0 && (
        <p className="py-6 text-center text-muted-foreground">No delivery orders are ready to send.</p>
      )}
    </DashboardLayout>
  );
}

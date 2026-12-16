'use client';

import { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Banknote } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { PageHeader } from '@/components/shared/PageHeader';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { formatPrice } from '@/lib/config';
import { OrderPriceBreakdown } from '@/features/orders/OrderPriceBreakdown';
import { PrintReceiptButton } from '@/features/orders/PrintReceiptButton';
import type { Order } from '@/types';

function methodLabel(method: Order['paymentMethod']) {
  if (method === 'cod') return 'Cash on delivery';
  if (method === 'card') return 'Card';
  if (method === 'cash') return 'Cash';
  return method;
}

export default function CashierPage() {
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

  const markPaid = async (orderId: string) => {
    const res = await fetch(`/api/orders/${orderId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ paymentStatus: 'paid' }),
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok) {
      toast.success('Payment marked as received');
      load();
    } else {
      toast.error(data.error ?? 'Could not confirm the payment');
    }
  };

  const pending = orders.filter((order) => order.paymentStatus === 'pending' && order.status !== 'cancelled');
  const paid = orders.filter((order) => order.paymentStatus === 'paid');

  return (
    <DashboardLayout role="cashier">
      <PageHeader
        title="Counter payments"
        description="Take card or cash for every order. Served only means the food reached the customer. Print the receipt here for the thermal printer."
      />

      <h2 className="mb-3 text-lg font-semibold">Waiting for payment ({pending.length})</h2>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {pending.map((order) => (
          <Card key={order.id} className="border-white/10 bg-card/60 backdrop-blur-sm">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between gap-2">
                <CardTitle className="text-lg">{order.orderNumber}</CardTitle>
                <Badge variant="secondary">{methodLabel(order.paymentMethod)}</Badge>
              </div>
              <p className="text-sm text-muted-foreground">
                {order.customerName} · <span className="capitalize">{order.status}</span> ·{' '}
                <span className="capitalize">{order.type}</span>
                {order.tableNumber ? ` · Table ${order.tableNumber}` : ''}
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
              <Button className="w-full bg-gradient-to-r from-violet-600 to-indigo-600" onClick={() => markPaid(order.id)}>
                <Banknote className="mr-2 h-4 w-4" />
                Payment received
              </Button>
              <PrintReceiptButton order={order} className="w-full" />
            </CardContent>
          </Card>
        ))}
      </div>
      {pending.length === 0 && (
        <p className="py-10 text-center text-muted-foreground">No payments waiting.</p>
      )}

      <h2 className="mb-3 mt-10 text-lg font-semibold">Received</h2>
      <div className="space-y-2">
        {paid.slice(0, 12).map((order) => (
          <div key={order.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-card/60 p-4">
            <div>
              <p className="font-medium">{order.orderNumber}</p>
              <p className="text-sm text-muted-foreground">
                {order.customerName} · {methodLabel(order.paymentMethod)}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <PrintReceiptButton order={order} />
              <div className="text-right">
                <Badge>Paid</Badge>
                <p className="mt-1 font-bold">{formatPrice(order.total)}</p>
              </div>
            </div>
          </div>
        ))}
        {paid.length === 0 && (
          <p className="text-sm text-muted-foreground">Payments the cashier confirms show up here.</p>
        )}
      </div>
    </DashboardLayout>
  );
}

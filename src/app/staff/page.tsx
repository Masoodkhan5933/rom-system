'use client';

import { useEffect, useState, useCallback } from 'react';
import { toast } from 'sonner';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { PageHeader } from '@/components/shared/PageHeader';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { formatPrice } from '@/lib/config';
import { cn } from '@/lib/utils';
import type { Order, OrderStatus } from '@/types';
import { Clock, ChefHat } from 'lucide-react';
import { PrintReceiptButton } from '@/features/orders/PrintReceiptButton';

function waiterActions(order: Order): OrderStatus[] {
  if (order.status === 'pending' && order.type !== 'delivery') return ['confirmed', 'cancelled'];
  if (order.status === 'ready') return ['completed'];
  return [];
}

export default function StaffDashboard() {
  const [orders, setOrders] = useState<Order[]>([]);

  const load = useCallback(() => {
    fetch('/api/orders?status=pending,confirmed,preparing,ready')
      .then((r) => r.json())
      .then((data) =>
        setOrders(
          (data.orders ?? []).filter(
            (order: Order) =>
              (order.status === 'pending' && order.type !== 'delivery') || order.status === 'ready',
          ),
        ),
      );
  }, []);

  useEffect(() => {
    load();
    const interval = setInterval(load, 10000);
    return () => clearInterval(interval);
  }, [load]);

  const updateStatus = async (orderId: string, status: OrderStatus) => {
    const res = await fetch(`/api/orders/${orderId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok) {
      toast.success(`Order updated to ${status}`);
      load();
    } else {
      toast.error(data.error ?? 'Could not update the order');
    }
  };

  return (
    <DashboardLayout role="waiter">
      <PageHeader
        title="Active Orders"
        description="Accept dine-in and takeaway orders, then mark ready meals as delivered. Cash is confirmed by the cashier at the counter."
      />

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {orders.map((order) => (
          <Card key={order.id} className={cn('border-white/10 bg-card/60 backdrop-blur-sm', order.priority === 'high' && 'ring-2 ring-amber-400')}>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">{order.orderNumber}</CardTitle>
                <Badge>{order.status}</Badge>
              </div>
              <div className="flex items-center gap-3 text-sm text-muted-foreground">
                <span className="capitalize">{order.type}</span>
                {order.tableNumber && <span>Table {order.tableNumber}</span>}
                <span className="flex items-center gap-1"><Clock className="h-3 w-3" />{new Date(order.createdAt).toLocaleTimeString()}</span>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              {order.items.map((item) => (
                <div key={item.id} className="flex justify-between text-sm">
                  <span>{item.quantity}x {item.name}</span>
                  <span>{formatPrice(item.subtotal)}</span>
                </div>
              ))}
              <div className="flex justify-between border-t pt-2 font-bold">
                <span>Total</span>
                <span>{formatPrice(order.total)}</span>
              </div>
              <p className="text-xs capitalize text-muted-foreground">
                Payment: {order.paymentMethod} · {order.paymentStatus}
                {order.paymentStatus === 'pending' && (order.paymentMethod === 'cash' || order.paymentMethod === 'cod')
                  ? ' — cashier collects this'
                  : ''}
              </p>
              <PrintReceiptButton order={order} />
              <div className="flex flex-wrap gap-2 pt-2">
                {waiterActions(order).map((status) => (
                  <Button key={status} size="sm" variant={status === 'cancelled' ? 'destructive' : 'default'} onClick={() => updateStatus(order.id, status)} className={status !== 'cancelled' ? 'bg-gradient-to-r from-violet-600 to-indigo-600' : ''}>
                    {status}
                  </Button>
                ))}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {orders.length === 0 && (
        <div className="flex flex-col items-center py-20 text-muted-foreground">
          <ChefHat className="mb-4 h-12 w-12" />
          <p>No active orders right now</p>
        </div>
      )}
    </DashboardLayout>
  );
}

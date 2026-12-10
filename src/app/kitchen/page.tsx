'use client';

import { useEffect, useState, useCallback, useRef } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { PageHeader } from '@/components/shared/PageHeader';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { useUIStore } from '@/stores/ui-store';
import { cn } from '@/lib/utils';
import { createClient, hasSupabaseConfig } from '@/lib/supabase/client';
import type { Order, OrderStatus } from '@/types';
import { Flame, Volume2, VolumeX } from 'lucide-react';
import { PrintReceiptButton } from '@/features/orders/PrintReceiptButton';
import { toast } from 'sonner';

const columns: { status: OrderStatus; label: string; color: string }[] = [
  { status: 'confirmed', label: 'New', color: 'border-blue-500' },
  { status: 'preparing', label: 'Preparing', color: 'border-orange-500' },
  { status: 'ready', label: 'Ready', color: 'border-emerald-500' },
  { status: 'completed', label: 'Completed', color: 'border-gray-400' },
];

export default function KitchenDashboard() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [preparingLimit, setPreparingLimit] = useState(5);
  const { soundEnabled, setSoundEnabled } = useUIStore();
  const prevCountRef = useRef(0);

  const load = useCallback(() => {
    fetch('/api/orders?status=confirmed,preparing,ready,completed')
      .then((r) => r.json())
      .then((data) => {
        const newOrders = (data.orders ?? []).filter((o: Order) =>
          ['confirmed', 'preparing', 'ready', 'completed'].includes(o.status),
        );
        const active = newOrders.filter((o: Order) => o.status !== 'completed');
        if (soundEnabled && active.length > prevCountRef.current) {
          try {
            const audio = new Audio('/notification.mp3');
            audio.play().catch(() => {});
          } catch {
            /* silent */
          }
          toast.info('Kitchen board updated');
        }
        prevCountRef.current = active.length;
        setOrders(newOrders);
      });
    fetch('/api/settings?resource=settings')
      .then((r) => r.json())
      .then((d) => {
        const limit = Number(d.settings?.maxPreparingOrders);
        if (limit > 0) setPreparingLimit(limit);
      })
      .catch(() => setPreparingLimit(5));
  }, [soundEnabled]);

  useEffect(() => {
    load();
    const hasConfig = hasSupabaseConfig();
    const channel = hasConfig
      ? createClient()
          .channel('kitchen-orders')
          .on(
            'postgres_changes',
            { event: '*', schema: 'public', table: 'orders' },
            () => load(),
          )
          .subscribe()
      : null;

    const interval = setInterval(load, 15000);
    return () => {
      clearInterval(interval);
      if (channel && hasConfig) {
        try {
          createClient().removeChannel(channel);
        } catch {
          /* ignore */
        }
      }
    };
  }, [load]);

  const updateStatus = async (orderId: string, status: OrderStatus) => {
    const preparingNow = orders.filter((order) => order.status === 'preparing').length;
    if (status === 'preparing' && preparingNow >= preparingLimit) {
      toast.error(`Only ${preparingLimit} orders can be preparing at once`);
      return;
    }
    const res = await fetch(`/api/orders/${orderId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      toast.error(data.error ?? 'Could not update the order');
      return;
    }
    load();
  };

  const getElapsed = (createdAt: string) => {
    const mins = Math.floor((Date.now() - new Date(createdAt).getTime()) / 60000);
    return `${mins}m`;
  };

  return (
    <DashboardLayout role="kitchen">
      <PageHeader title="Kitchen Display" description="Live order queue via Supabase Realtime">
        <div className="flex items-center gap-3">
          {soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
          <Switch checked={soundEnabled} onCheckedChange={setSoundEnabled} />
          <Label>Sound</Label>
        </div>
      </PageHeader>

      <div className="grid gap-4 lg:grid-cols-4">
        {columns.map((col) => {
          const matches = orders.filter((o) => o.status === col.status);
          const colOrders =
            col.status === 'completed'
              ? [...matches].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).slice(0, 5)
              : matches;
          const preparingFull =
            col.status === 'confirmed' &&
            orders.filter((o) => o.status === 'preparing').length >= preparingLimit;
          return (
            <div key={col.status} className="flex min-h-0 flex-col">
              <div className={cn('mb-3 flex items-center gap-2 border-b-2 pb-2', col.color)}>
                <Flame className="h-4 w-4" />
                <h3 className="font-semibold">{col.label}</h3>
                <Badge variant="secondary">
                  {col.status === 'preparing'
                    ? `${matches.length}/${preparingLimit}`
                    : colOrders.length}
                </Badge>
              </div>
              <div className="max-h-[calc(100vh-240px)] space-y-3 overflow-y-auto pr-1">
                {colOrders.map((order) => (
                  <Card
                    key={order.id}
                    className={cn(
                      'border-white/10 bg-card/80',
                      order.priority === 'high' && 'ring-2 ring-red-500',
                    )}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <span className="text-lg font-bold">{order.orderNumber}</span>
                        <Badge variant="outline">{getElapsed(order.createdAt)}</Badge>
                      </div>
                      <p className="text-xs capitalize text-muted-foreground">
                        {order.type}
                        {order.tableNumber ? ` · T${order.tableNumber}` : ''}
                      </p>
                      <div className="mt-3 space-y-1">
                        {order.items.map((item) => (
                          <p key={item.id} className="text-sm font-medium">
                            {item.quantity}x {item.name}
                          </p>
                        ))}
                      </div>
                      {order.notes && (
                        <p className="mt-2 text-xs text-amber-600">Note: {order.notes}</p>
                      )}
                      <div className="mt-3 flex flex-wrap gap-2">
                        <PrintReceiptButton order={order} className="flex-1" />
                        {col.status === 'confirmed' && (
                          <Button
                            size="sm"
                            className="flex-1"
                            disabled={preparingFull}
                            onClick={() => updateStatus(order.id, 'preparing')}
                          >
                            {preparingFull ? 'Kitchen full' : 'Start'}
                          </Button>
                        )}
                        {col.status === 'preparing' && (
                          <Button
                            size="sm"
                            className="flex-1 bg-emerald-600"
                            onClick={() => updateStatus(order.id, 'ready')}
                          >
                            Ready
                          </Button>
                        )}
                        {col.status === 'ready' && (
                          <p className="w-full text-xs text-muted-foreground">
                            Waiting for the waiter to complete this order
                          </p>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </DashboardLayout>
  );
}

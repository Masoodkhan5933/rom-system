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
    await fetch(`/api/orders/${orderId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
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
          const colOrders = orders.filter((o) => o.status === col.status).slice(0, col.status === 'completed' ? 8 : 50);
          return (
            <div key={col.status}>
              <div className={cn('mb-3 flex items-center gap-2 border-b-2 pb-2', col.color)}>
                <Flame className="h-4 w-4" />
                <h3 className="font-semibold">{col.label}</h3>
                <Badge variant="secondary">{colOrders.length}</Badge>
              </div>
              <div className="space-y-3">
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
                            onClick={() => updateStatus(order.id, 'preparing')}
                          >
                            Start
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
                          <Button
                            size="sm"
                            variant="outline"
                            className="flex-1"
                            onClick={() => updateStatus(order.id, 'completed')}
                          >
                            Done
                          </Button>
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

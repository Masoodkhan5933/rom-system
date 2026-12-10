'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ClipboardList, Heart, MapPin, ArrowRight, Clock, Plus } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { PageHeader } from '@/components/shared/PageHeader';
import { StatCard } from '@/components/shared/StatCard';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { RemoteImage } from '@/components/shared/RemoteImage';
import { formatPrice } from '@/lib/config';
import { useAuth } from '@/contexts/auth-context';
import { useCartStore } from '@/stores/cart-store';
import { toast } from 'sonner';
import type { MenuItem, Order } from '@/types';

export default function CustomerDashboard() {
  const { user } = useAuth();
  const addItem = useCartStore((s) => s.addItem);
  const [orders, setOrders] = useState<Order[]>([]);
  const [menu, setMenu] = useState<MenuItem[]>([]);

  useEffect(() => {
    fetch('/api/orders?limit=5')
      .then((r) => r.json())
      .then((data) => setOrders(data.orders ?? []));
    fetch('/api/menu')
      .then((r) => r.json())
      .then((data) => setMenu(data.items ?? []));
  }, []);

  const activeOrders = orders.filter((o) => !['completed', 'cancelled', 'delivered'].includes(o.status));

  const addDish = (item: MenuItem) => {
    if (item.inStock === false || item.stockStatus === 'out' || !item.isAvailable) {
      toast.error(`${item.name} is out of stock`);
      return;
    }
    addItem({ menuItemId: item.id, quantity: 1, sizeId: item.sizes[0]?.id, addonIds: [] });
    toast.success(`${item.name} added to cart`);
  };

  return (
    <DashboardLayout role="customer">
      <PageHeader
        title={`Welcome back, ${user?.firstName}!`}
        description="Order from the menu, then check your recent orders"
      />

      <Card className="border-white/10 bg-card/60 backdrop-blur-sm">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Menu</CardTitle>
          <Link href="/menu">
            <Button variant="ghost" size="sm">
              View all <ArrowRight className="ml-1 h-3 w-3" />
            </Button>
          </Link>
        </CardHeader>
        <CardContent>
          {menu.length === 0 ? (
            <p className="text-sm text-muted-foreground">Menu is loading...</p>
          ) : (
            <div className="flex gap-4 overflow-x-auto pb-2">
              {menu.map((item) => {
                const price = item.discountPercent
                  ? Math.round(item.basePrice * (1 - item.discountPercent / 100))
                  : item.basePrice;
                const out = item.inStock === false || item.stockStatus === 'out' || !item.isAvailable;
                return (
                  <div
                    key={item.id}
                    className="w-52 shrink-0 overflow-hidden rounded-2xl border border-border/60 bg-background"
                  >
                    <div className="relative h-32">
                      <RemoteImage src={item.image} alt={item.name} fill className="object-cover" />
                    </div>
                    <div className="space-y-2 p-3">
                      <div>
                        <p className="line-clamp-1 font-medium">{item.name}</p>
                        <p className="text-sm text-violet-600">{formatPrice(price)}</p>
                      </div>
                      <div className="flex items-center justify-between text-xs text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {item.prepTimeMinutes} min
                        </span>
                        <Button size="sm" variant="outline" disabled={out} onClick={() => addDish(item)}>
                          <Plus className="mr-1 h-3 w-3" />
                          {out ? 'Out' : 'Add'}
                        </Button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard title="Total Orders" value={String(orders.length)} icon={ClipboardList} />
        <StatCard title="Active Orders" value={String(activeOrders.length)} changeType="neutral" icon={ClipboardList} />
        <StatCard title="Favorites" value="—" icon={Heart} />
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <Card className="border-white/10 bg-card/60 backdrop-blur-sm">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Recent Orders</CardTitle>
            <Link href="/dashboard/orders">
              <Button variant="ghost" size="sm">View All <ArrowRight className="ml-1 h-3 w-3" /></Button>
            </Link>
          </CardHeader>
          <CardContent className="space-y-3">
            {orders.length === 0 ? (
              <p className="text-sm text-muted-foreground">No orders yet. Scroll the menu above to start one.</p>
            ) : (
              orders.slice(0, 5).map((order) => (
                <Link key={order.id} href={`/orders/${order.id}`} className="flex items-center justify-between rounded-xl border border-border/50 p-3 transition-colors hover:bg-muted/50">
                  <div>
                    <p className="font-medium">{order.orderNumber}</p>
                    <p className="text-sm text-muted-foreground">{new Date(order.createdAt).toLocaleDateString()}</p>
                  </div>
                  <div className="text-right">
                    <Badge variant="outline">{order.status}</Badge>
                    <p className="mt-1 text-sm font-medium">{formatPrice(order.total)}</p>
                  </div>
                </Link>
              ))
            )}
          </CardContent>
        </Card>

        <Card className="border-white/10 bg-card/60 backdrop-blur-sm">
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-3">
            <Link href="/menu"><Button variant="outline" className="w-full justify-start"><ClipboardList className="mr-2 h-4 w-4" />Browse Menu</Button></Link>
            <Link href="/dashboard/favorites"><Button variant="outline" className="w-full justify-start"><Heart className="mr-2 h-4 w-4" />View Favorites</Button></Link>
            <Link href="/dashboard/addresses"><Button variant="outline" className="w-full justify-start"><MapPin className="mr-2 h-4 w-4" />Manage Addresses</Button></Link>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}

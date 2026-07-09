'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ClipboardList, Heart, MapPin, ArrowRight } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { PageHeader } from '@/components/shared/PageHeader';
import { StatCard } from '@/components/shared/StatCard';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { formatPrice } from '@/lib/config';
import { useAuth } from '@/contexts/auth-context';
import type { Order } from '@/types';

export default function CustomerDashboard() {
  const { user } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);

  useEffect(() => {
    fetch('/api/orders?limit=5')
      .then((r) => r.json())
      .then((data) => setOrders(data.orders ?? []));
  }, []);

  const activeOrders = orders.filter((o) => !['completed', 'cancelled', 'delivered'].includes(o.status));

  return (
    <DashboardLayout role="customer">
      <PageHeader
        title={`Welcome back, ${user?.firstName}!`}
        description="Manage your orders, favorites, and account"
      />

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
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
              <p className="text-sm text-muted-foreground">No orders yet. <Link href="/menu" className="text-violet-600">Browse menu</Link></p>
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

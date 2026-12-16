'use client';

import { use } from 'react';
import Link from 'next/link';
import { ArrowLeft, RefreshCw } from 'lucide-react';
import MarketingNavbar from '@/components/layout/MarketingNavbar';
import MarketingFooter from '@/components/layout/MarketingFooter';
import { OrderTimeline, useOrderPolling } from '@/features/orders/OrderTimeline';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { formatPrice } from '@/lib/config';
import { OrderPriceBreakdown } from '@/features/orders/OrderPriceBreakdown';
import { useCartStore } from '@/stores/cart-store';
import { toast } from 'sonner';

const statusColors: Record<string, string> = {
  pending: 'bg-amber-100 text-amber-800',
  confirmed: 'bg-blue-100 text-blue-800',
  preparing: 'bg-orange-100 text-orange-800',
  ready: 'bg-emerald-100 text-emerald-800',
  completed: 'bg-green-100 text-green-800',
  delivered: 'bg-green-100 text-green-800',
};

export default function OrderTrackingPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const order = useOrderPolling(id);
  const addItem = useCartStore((s) => s.addItem);

  const handleReorder = () => {
    if (!order) return;
    order.items.forEach((item) => {
      addItem({
        menuItemId: item.menuItemId,
        quantity: item.quantity,
        addonIds: [],
      });
    });
    toast.success('Items added to cart');
  };

  if (!order) {
    return (
      <>
        <MarketingNavbar />
        <main className="flex min-h-[50vh] items-center justify-center">
          <RefreshCw className="h-8 w-8 animate-spin text-violet-600" />
        </main>
        <MarketingFooter />
      </>
    );
  }

  return (
    <>
      <MarketingNavbar />
      <main className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
        <Link href="/dashboard/orders" className="mb-6 inline-flex items-center text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="mr-1 h-4 w-4" /> Back to orders
        </Link>

        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Order {order.orderNumber}</h1>
            <p className="mt-1 text-muted-foreground">
              Placed {new Date(order.createdAt).toLocaleString()}
            </p>
          </div>
          <div className="flex flex-col items-end gap-2">
            <Badge className={statusColors[order.status] ?? ''}>
              {order.status.replace(/-/g, ' ')}
            </Badge>
          </div>
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-2">
          <Card className="border-white/10 bg-card/60 backdrop-blur-sm">
            <CardHeader><CardTitle>Order Status</CardTitle></CardHeader>
            <CardContent>
              <OrderTimeline timeline={order.timeline} currentStatus={order.status} type={order.type} />
            </CardContent>
          </Card>

          <Card className="border-white/10 bg-card/60 backdrop-blur-sm">
            <CardHeader><CardTitle>Order Details</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="text-sm">
                <p><span className="text-muted-foreground">Type:</span> {order.type}</p>
                {order.tableNumber && <p><span className="text-muted-foreground">Table:</span> {order.tableNumber}</p>}
                <p>
                  <span className="text-muted-foreground">Payment:</span>{' '}
                  <span className="capitalize">{order.paymentMethod === 'cod' ? 'cash on delivery' : order.paymentMethod}</span>
                  {' · '}
                  <span className="capitalize">{order.paymentStatus}</span>
                </p>
                {order.paymentStatus === 'pending' && (
                  <p className="mt-1 text-amber-700 dark:text-amber-300">
                    Pay the cashier by card or cash. The order can be served before the payment is taken.
                  </p>
                )}
                {order.paymentStatus === 'paid' && (
                  <p className="mt-1 text-emerald-700 dark:text-emerald-300">Payment received.</p>
                )}
              </div>
              <Separator />
              {order.items.map((item) => (
                <div key={item.id} className="flex justify-between text-sm">
                  <span>{item.quantity}x {item.name}</span>
                  <span>{formatPrice(item.subtotal)}</span>
                </div>
              ))}
              <Separator />
              <OrderPriceBreakdown
                subtotal={order.subtotal}
                tax={order.tax}
                deliveryFee={order.deliveryFee}
                discount={order.discount}
                total={order.total}
                couponCode={order.couponCode}
              />
              {order.status === 'completed' && (
                <Button onClick={handleReorder} variant="outline" className="w-full">
                  Reorder
                </Button>
              )}
            </CardContent>
          </Card>
        </div>
      </main>
      <MarketingFooter />
    </>
  );
}

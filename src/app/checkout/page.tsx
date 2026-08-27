'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import MarketingNavbar from '@/components/layout/MarketingNavbar';
import MarketingFooter from '@/components/layout/MarketingFooter';
import { useCartStore } from '@/stores/cart-store';
import { useAuth } from '@/contexts/auth-context';
import { StripePayment } from '@/features/checkout/StripePayment';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { formatPrice } from '@/lib/config';
import type { Address, OrderType, PaymentMethod } from '@/types';
import { cn } from '@/lib/utils';
import { Utensils, ShoppingBag, Truck, CreditCard, Banknote, Wallet } from 'lucide-react';

const orderTypes: { type: OrderType; label: string; icon: typeof Utensils }[] = [
  { type: 'dine-in', label: 'Dine In', icon: Utensils },
  { type: 'takeaway', label: 'Takeaway', icon: ShoppingBag },
  { type: 'delivery', label: 'Delivery', icon: Truck },
];

const paymentMethods: { method: PaymentMethod; label: string; icon: typeof CreditCard }[] = [
  { method: 'card', label: 'Card', icon: CreditCard },
  { method: 'cash', label: 'Cash', icon: Banknote },
  { method: 'cod', label: 'Cash on Delivery', icon: Banknote },
  { method: 'wallet', label: 'Wallet', icon: Wallet },
];

export default function CheckoutPage() {
  const router = useRouter();
  const { user } = useAuth();
  const { items, couponCode, clearCart } = useCartStore();
  const [orderType, setOrderType] = useState<OrderType>('takeaway');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('card');
  const [tableNumber, setTableNumber] = useState('');
  const [notes, setNotes] = useState('');
  const [name, setName] = useState(user?.firstName ? `${user.firstName} ${user.lastName}` : '');
  const [email, setEmail] = useState(user?.email ?? '');
  const [phone, setPhone] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [estimatedTotal, setEstimatedTotal] = useState(0);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [addressId, setAddressId] = useState('');

  useEffect(() => {
    if (items.length === 0) router.push('/cart');
  }, [items, router]);

  useEffect(() => {
    if (user) {
      setName(`${user.firstName} ${user.lastName}`);
      setEmail(user.email);
      fetch('/api/customer?action=addresses')
        .then((r) => r.json())
        .then((d) => {
          const list = d.addresses ?? [];
          setAddresses(list);
          const def = list.find((a: Address) => a.isDefault) ?? list[0];
          if (def) setAddressId(def.id);
        });
    }
  }, [user]);

  useEffect(() => {
    fetch('/api/v1/checkout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'quote',
        items,
        type: orderType,
        couponCode,
      }),
    })
      .then((r) => r.json())
      .then((json) => setEstimatedTotal(json.data?.total ?? 0))
      .catch(() => setEstimatedTotal(0));
  }, [items, orderType, couponCode]);

  const placeOrder = async (stripePaymentIntentId?: string) => {
    if (orderType === 'delivery' && !addressId) {
      toast.error('Select a delivery address');
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: orderType,
          customerName: name,
          customerEmail: email,
          customerPhone: phone,
          items,
          tableNumber: orderType === 'dine-in' ? tableNumber : undefined,
          addressId: orderType === 'delivery' ? addressId : undefined,
          notes,
          couponCode,
          paymentMethod,
          stripePaymentIntentId,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      clearCart();
      toast.success('Order placed successfully!');
      router.push(`/orders/${data.order.id}`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Order failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <MarketingNavbar />
      <main className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-bold">Checkout</h1>

        <div className="mt-8 space-y-6">
          <Card className="border-white/10 bg-card/60 backdrop-blur-sm">
            <CardHeader><CardTitle>Order Type</CardTitle></CardHeader>
            <CardContent>
              <div className="grid grid-cols-3 gap-3">
                {orderTypes.map(({ type, label, icon: Icon }) => (
                  <button
                    key={type}
                    onClick={() => setOrderType(type)}
                    className={cn(
                      'flex flex-col items-center gap-2 rounded-xl border-2 p-4 transition-all',
                      orderType === type
                        ? 'border-violet-600 bg-violet-50 dark:bg-violet-950/30'
                        : 'border-border hover:border-violet-300',
                    )}
                  >
                    <Icon className="h-6 w-6" />
                    <span className="text-sm font-medium">{label}</span>
                  </button>
                ))}
              </div>
              {orderType === 'dine-in' && (
                <div className="mt-4">
                  <Label>Table Number</Label>
                  <Input value={tableNumber} onChange={(e) => setTableNumber(e.target.value)} placeholder="e.g. 5" className="mt-1" />
                </div>
              )}
              {orderType === 'delivery' && (
                <div className="mt-4">
                  <Label>Delivery address</Label>
                  {addresses.length ? (
                    <select
                      className="mt-1 flex h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
                      value={addressId}
                      onChange={(e) => setAddressId(e.target.value)}
                    >
                      {addresses.map((a) => (
                        <option key={a.id} value={a.id}>
                          {a.label}: {a.line1}, {a.city}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <p className="mt-2 text-sm text-muted-foreground">
                      No saved addresses. Add one in your dashboard first.
                    </p>
                  )}
                </div>
              )}
              {estimatedTotal > 0 && (
                <p className="mt-4 text-sm font-medium">
                  Estimated total: {formatPrice(estimatedTotal)}
                </p>
              )}
            </CardContent>
          </Card>

          <Card className="border-white/10 bg-card/60 backdrop-blur-sm">
            <CardHeader><CardTitle>Contact Details</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div><Label>Name</Label><Input value={name} onChange={(e) => setName(e.target.value)} className="mt-1" /></div>
              <div><Label>Email</Label><Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="mt-1" /></div>
              <div><Label>Phone</Label><Input value={phone} onChange={(e) => setPhone(e.target.value)} className="mt-1" /></div>
              <div><Label>Notes</Label><Textarea value={notes} onChange={(e) => setNotes(e.target.value)} className="mt-1" /></div>
            </CardContent>
          </Card>

          <Card className="border-white/10 bg-card/60 backdrop-blur-sm">
            <CardHeader><CardTitle>Payment Method</CardTitle></CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {paymentMethods.map(({ method, label, icon: Icon }) => (
                  <button
                    key={method}
                    onClick={() => setPaymentMethod(method)}
                    className={cn(
                      'flex flex-col items-center gap-2 rounded-xl border-2 p-3 transition-all',
                      paymentMethod === method
                        ? 'border-violet-600 bg-violet-50 dark:bg-violet-950/30'
                        : 'border-border',
                    )}
                  >
                    <Icon className="h-5 w-5" />
                    <span className="text-xs font-medium">{label}</span>
                  </button>
                ))}
              </div>
              <Separator className="my-6" />
              {paymentMethod === 'card' ? (
                <StripePayment
                  amount={Math.max(estimatedTotal, 500)}
                  metadata={{ customerEmail: email }}
                  onSuccess={(piId) => placeOrder(piId)}
                />
              ) : (
                <Button
                  onClick={() => placeOrder()}
                  disabled={submitting || !name || !email || !phone}
                  className="w-full bg-gradient-to-r from-violet-600 to-indigo-600"
                  size="lg"
                >
                  {submitting ? 'Placing Order...' : 'Place Order'}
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

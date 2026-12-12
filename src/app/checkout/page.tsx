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
import { Utensils, ShoppingBag, Truck, CreditCard, Banknote, Plus, Pencil, Trash2 } from 'lucide-react';
import { PhoneField } from '@/components/shared/PhoneField';
import { AddressFormModal } from '@/components/addresses/AddressFormModal';
import { parsePkPhone } from '@/lib/phone';

const orderTypes: { type: OrderType; label: string; icon: typeof Utensils }[] = [
  { type: 'dine-in', label: 'Dine In', icon: Utensils },
  { type: 'takeaway', label: 'Takeaway', icon: ShoppingBag },
  { type: 'delivery', label: 'Delivery', icon: Truck },
];

const paymentMethods: { method: PaymentMethod; label: string; icon: typeof CreditCard }[] = [
  { method: 'card', label: 'Card', icon: CreditCard },
  { method: 'cash', label: 'Cash', icon: Banknote },
  { method: 'cod', label: 'Cash on Delivery', icon: Banknote },
];

export default function CheckoutPage() {
  const router = useRouter();
  const { user } = useAuth();
  const { items, couponCode, clearCart, restaurantId } = useCartStore();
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
  const [addressOpen, setAddressOpen] = useState(false);
  const [editingAddress, setEditingAddress] = useState<Address | null>(null);

  useEffect(() => {
    if (items.length === 0) router.push('/cart');
  }, [items, router]);

  useEffect(() => {
    if (user) {
      setName(`${user.firstName} ${user.lastName}`);
      setEmail(user.email);
      if (user.phone) setPhone(user.phone);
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

  useEffect(() => {
    setPaymentMethod((current) => {
      if (orderType === 'delivery') return 'cod';
      return current === 'cod' ? 'cash' : current;
    });
  }, [orderType]);

  const reloadAddresses = async (selectId?: string) => {
    const res = await fetch('/api/customer?action=addresses');
    const data = await res.json();
    const list: Address[] = data.addresses ?? [];
    setAddresses(list);
    if (selectId && list.some((a) => a.id === selectId)) setAddressId(selectId);
    else if (!list.some((a) => a.id === addressId)) {
      const def = list.find((a) => a.isDefault) ?? list[0];
      setAddressId(def?.id ?? '');
    }
  };

  const removeAddress = async (id: string) => {
    if (!confirm('Remove this address?')) return;
    const res = await fetch(`/api/customer?addressId=${id}`, { method: 'DELETE' });
    if (!res.ok) {
      toast.error('Failed to remove address');
      return;
    }
    toast.success('Address removed');
    if (addressId === id) setAddressId('');
    reloadAddresses();
  };

  const visiblePayments =
    orderType === 'delivery'
      ? paymentMethods.filter((entry) => entry.method === 'cod')
      : paymentMethods.filter((entry) => entry.method === 'card' || entry.method === 'cash');

  const placeOrder = async (stripePaymentIntentId?: string) => {
    const phoneCheck = parsePkPhone(phone, true);
    if (!phoneCheck.ok || !phoneCheck.value) {
      toast.error(phoneCheck.ok ? 'Phone number is required' : phoneCheck.message);
      return;
    }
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
          customerPhone: phoneCheck.value,
          items,
          tableNumber: orderType === 'dine-in' ? tableNumber : undefined,
          addressId: orderType === 'delivery' ? addressId : undefined,
          notes,
          couponCode: couponCode || undefined,
          paymentMethod,
          stripePaymentIntentId,
          restaurantId: restaurantId ?? undefined,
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
                <div className="mt-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <Label>Delivery address</Label>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setEditingAddress(null);
                        setAddressOpen(true);
                      }}
                    >
                      <Plus className="mr-1 h-4 w-4" /> Add address
                    </Button>
                  </div>
                  {addresses.length ? (
                    <div className="space-y-2">
                      {addresses.map((address) => (
                        <label
                          key={address.id}
                          className={cn(
                            'flex cursor-pointer items-start gap-3 rounded-xl border p-3',
                            addressId === address.id ? 'border-violet-600 bg-violet-50 dark:bg-violet-950/30' : 'border-border',
                          )}
                        >
                          <input
                            type="radio"
                            name="delivery-address"
                            className="mt-1"
                            checked={addressId === address.id}
                            onChange={() => setAddressId(address.id)}
                          />
                          <span className="flex-1 text-sm">
                            <span className="font-medium">{address.label}</span>
                            {address.isDefault ? ' · Default' : ''}
                            <span className="mt-0.5 block text-muted-foreground">
                              {address.line1}
                              {address.line2 ? `, ${address.line2}` : ''}, {address.city} {address.postcode}
                            </span>
                          </span>
                          <Button
                            type="button"
                            size="icon"
                            variant="ghost"
                            onClick={(event) => {
                              event.preventDefault();
                              setEditingAddress(address);
                              setAddressOpen(true);
                            }}
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            type="button"
                            size="icon"
                            variant="ghost"
                            onClick={(event) => {
                              event.preventDefault();
                              removeAddress(address.id);
                            }}
                          >
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        </label>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground">
                      No saved addresses yet. Add one to continue with delivery.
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
              <div>
                <Label>Name</Label>
                <Input value={name} readOnly disabled className="mt-1" />
              </div>
              <div>
                <Label>Email</Label>
                <Input type="email" value={email} readOnly disabled className="mt-1" />
              </div>
              <div>
                <Label>Phone</Label>
                <PhoneField value={phone} onChange={setPhone} className="mt-1" />
              </div>
              <div><Label>Notes</Label><Textarea value={notes} onChange={(e) => setNotes(e.target.value)} className="mt-1" /></div>
            </CardContent>
          </Card>

          <Card className="border-white/10 bg-card/60 backdrop-blur-sm">
            <CardHeader><CardTitle>Payment Method</CardTitle></CardHeader>
            <CardContent>
              {orderType !== 'delivery' && (
                <p className="mb-3 text-sm text-muted-foreground">Pay by card or cash.</p>
              )}
              <div className={cn('grid gap-3', visiblePayments.length > 1 ? 'grid-cols-2' : 'grid-cols-1')}>
                {visiblePayments.map(({ method, label, icon: Icon }) => (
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
                  onFallback={() => placeOrder()}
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
      <AddressFormModal
        open={addressOpen}
        onOpenChange={setAddressOpen}
        initial={editingAddress}
        onSaved={(address) => reloadAddresses(address.id)}
      />
      <MarketingFooter />
    </>
  );
}

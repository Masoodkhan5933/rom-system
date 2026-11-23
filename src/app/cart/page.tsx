'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Minus, Plus, Trash2, ShoppingBag, ArrowRight } from 'lucide-react';
import { toast } from 'sonner';
import MarketingNavbar from '@/components/layout/MarketingNavbar';
import MarketingFooter from '@/components/layout/MarketingFooter';
import { useCartStore } from '@/stores/cart-store';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { EmptyState } from '@/components/shared/EmptyState';
import { RemoteImage } from '@/components/shared/RemoteImage';
import { formatPrice, siteConfig } from '@/lib/config';
import type { MenuItem } from '@/types';

export default function CartPage() {
  const { items, updateQuantity, removeItem, updateNotes, couponCode, setCoupon, itemCount } = useCartStore();
  const [menuItems, setMenuItems] = useState<Record<string, MenuItem>>({});
  const [couponInput, setCouponInput] = useState(couponCode ?? '');
  const [discount, setDiscount] = useState(0);

  useEffect(() => {
    fetch('/api/menu')
      .then((r) => r.json())
      .then((data) => {
        const map: Record<string, MenuItem> = {};
        data.items.forEach((item: MenuItem) => { map[item.id] = item; });
        setMenuItems(map);
      });
  }, []);

  const getItemPrice = (cartItem: typeof items[0]) => {
    const menuItem = menuItems[cartItem.menuItemId];
    if (!menuItem) return 0;
    let price = menuItem.basePrice;
    if (menuItem.discountPercent) price = Math.round(price * (1 - menuItem.discountPercent / 100));
    const size = cartItem.sizeId ? menuItem.sizes.find((s) => s.id === cartItem.sizeId) : undefined;
    if (size) price += size.priceModifier;
    cartItem.addonIds.forEach((id) => {
      const addon = menuItem.addons.find((a) => a.id === id);
      if (addon) price += addon.price;
    });
    return price * cartItem.quantity;
  };

  const subtotal = items.reduce((sum, item) => sum + getItemPrice(item), 0);
  const tax = Math.round((subtotal - discount) * siteConfig.taxRate);
  const total = subtotal - discount + tax;

  const applyCoupon = async () => {
    const res = await fetch('/api/customer', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'validate-coupon', code: couponInput, subtotal }),
    });
    const data = await res.json();
    if (res.ok && data.valid && data.coupon) {
      const disc =
        data.coupon.discountType === 'percentage'
          ? Math.round(subtotal * (data.coupon.discountValue / 100))
          : data.coupon.discountValue;
      setDiscount(disc);
      setCoupon(couponInput);
      toast.success('Coupon applied!');
    } else {
      toast.error('Invalid coupon code');
    }
  };

  if (itemCount() === 0) {
    return (
      <>
        <MarketingNavbar />
        <main className="mx-auto max-w-3xl px-4 py-20">
          <EmptyState
            icon={ShoppingBag}
            title="Your cart is empty"
            description="Browse our menu and add some delicious dishes to get started."
            actionLabel="Browse Menu"
            onAction={() => window.location.href = '/menu'}
          />
        </main>
        <MarketingFooter />
      </>
    );
  }

  return (
    <>
      <MarketingNavbar />
      <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-bold">Your Cart</h1>
        <p className="mt-1 text-muted-foreground">{itemCount()} items</p>

        <div className="mt-8 grid gap-8 lg:grid-cols-3">
          <div className="space-y-4 lg:col-span-2">
            {items.map((cartItem) => {
              const menuItem = menuItems[cartItem.menuItemId];
              if (!menuItem) return null;
              const key = `${cartItem.menuItemId}-${cartItem.sizeId ?? 'default'}`;
              return (
                <Card key={key} className="border-white/10 bg-card/60 backdrop-blur-sm">
                  <CardContent className="flex gap-4 p-4">
                    <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl">
                      <RemoteImage
                        src={menuItem.image}
                        alt={menuItem.name}
                        fill
                        className="object-cover"
                      />
                    </div>
                    <div className="flex flex-1 flex-col">
                      <div className="flex items-start justify-between">
                        <div>
                          <h3 className="font-semibold">{menuItem.name}</h3>
                          {cartItem.sizeId && (
                            <p className="text-sm text-muted-foreground">
                              {menuItem.sizes.find((s) => s.id === cartItem.sizeId)?.name}
                            </p>
                          )}
                        </div>
                        <p className="font-bold">{formatPrice(getItemPrice(cartItem))}</p>
                      </div>
                      <Textarea
                        placeholder="Special instructions..."
                        className="mt-2 min-h-[60px] text-sm"
                        value={cartItem.notes ?? ''}
                        onChange={(e) => updateNotes(cartItem.menuItemId, e.target.value, cartItem.sizeId)}
                      />
                      <div className="mt-3 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Button
                            variant="outline"
                            size="icon"
                            className="h-8 w-8"
                            onClick={() => updateQuantity(cartItem.menuItemId, cartItem.quantity - 1, cartItem.sizeId)}
                          >
                            <Minus className="h-3 w-3" />
                          </Button>
                          <span className="w-8 text-center font-medium">{cartItem.quantity}</span>
                          <Button
                            variant="outline"
                            size="icon"
                            className="h-8 w-8"
                            onClick={() => updateQuantity(cartItem.menuItemId, cartItem.quantity + 1, cartItem.sizeId)}
                          >
                            <Plus className="h-3 w-3" />
                          </Button>
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => removeItem(cartItem.menuItemId, cartItem.sizeId)}
                        >
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          <div>
            <Card className="sticky top-24 border-white/10 bg-card/60 backdrop-blur-xl">
              <CardHeader>
                <CardTitle>Order Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex gap-2">
                  <Input
                    placeholder="Coupon code"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                  />
                  <Button variant="outline" onClick={applyCoupon}>Apply</Button>
                </div>
                <Separator />
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Subtotal</span>
                    <span>{formatPrice(subtotal)}</span>
                  </div>
                  {discount > 0 && (
                    <div className="flex justify-between text-emerald-600">
                      <span>Discount</span>
                      <span>-{formatPrice(discount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Tax ({(siteConfig.taxRate * 100).toFixed(0)}%)</span>
                    <span>{formatPrice(tax)}</span>
                  </div>
                  <Separator />
                  <div className="flex justify-between text-lg font-bold">
                    <span>Total</span>
                    <span>{formatPrice(total)}</span>
                  </div>
                </div>
                <Link href="/checkout">
                  <Button className="w-full bg-gradient-to-r from-violet-600 to-indigo-600" size="lg">
                    Proceed to Checkout
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
      <MarketingFooter />
    </>
  );
}

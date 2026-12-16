import { formatPrice } from '@/lib/config';

export function OrderPriceBreakdown({
  subtotal,
  tax,
  deliveryFee,
  discount,
  total,
  couponCode,
}: {
  subtotal: number;
  tax: number;
  deliveryFee: number;
  discount: number;
  total: number;
  couponCode?: string;
}) {
  const taxable = Math.max(0, subtotal - discount);
  const taxPercent = taxable > 0 && tax > 0 ? Math.round((tax / taxable) * 100) : null;

  return (
    <div className="space-y-1 text-sm">
      <div className="flex justify-between">
        <span className="text-muted-foreground">Subtotal</span>
        <span>{formatPrice(subtotal)}</span>
      </div>
      {discount > 0 && (
        <div className="flex justify-between">
          <span className="text-muted-foreground">
            Discount{couponCode ? ` (${couponCode})` : ''}
          </span>
          <span>-{formatPrice(discount)}</span>
        </div>
      )}
      {tax > 0 && (
        <div className="flex justify-between">
          <span className="text-muted-foreground">Tax{taxPercent != null ? ` (${taxPercent}%)` : ''}</span>
          <span>{formatPrice(tax)}</span>
        </div>
      )}
      {deliveryFee > 0 && (
        <div className="flex justify-between">
          <span className="text-muted-foreground">Delivery</span>
          <span>{formatPrice(deliveryFee)}</span>
        </div>
      )}
      <div className="flex justify-between border-t pt-2 font-bold">
        <span>Total</span>
        <span>{formatPrice(total)}</span>
      </div>
    </div>
  );
}

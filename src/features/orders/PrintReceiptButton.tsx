'use client';

import { Printer } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { printOrderReceipt } from '@/features/orders/print-receipt';
import type { Order } from '@/types';

const printable = new Set(['ready', 'completed', 'delivered']);

export function PrintReceiptButton({
  order,
  size = 'sm',
  className,
}: {
  order: Order;
  size?: 'sm' | 'default';
  className?: string;
}) {
  if (!printable.has(order.status)) return null;

  return (
    <Button
      type="button"
      size={size}
      variant="outline"
      className={className}
      onClick={() => {
        printOrderReceipt(order).catch((error) => {
          toast.error(error instanceof Error ? error.message : 'Could not print receipt');
        });
      }}
    >
      <Printer className="mr-1 h-4 w-4" />
      Print receipt
    </Button>
  );
}

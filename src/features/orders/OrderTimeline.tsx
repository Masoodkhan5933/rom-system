'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Circle } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { OrderStatus, OrderTimelineEvent } from '@/types';

const statusSteps: { status: OrderStatus; label: string }[] = [
  { status: 'pending', label: 'Order Placed' },
  { status: 'confirmed', label: 'Confirmed' },
  { status: 'preparing', label: 'Preparing' },
  { status: 'ready', label: 'Ready' },
  { status: 'completed', label: 'Completed' },
];

const statusOrder: OrderStatus[] = statusSteps.map((s) => s.status);

interface OrderTimelineProps {
  timeline: OrderTimelineEvent[];
  currentStatus: OrderStatus;
  type: string;
}

export function OrderTimeline({ timeline, currentStatus, type }: OrderTimelineProps) {
  const steps =
    type === 'delivery' && (currentStatus === 'out-for-delivery' || currentStatus === 'delivered')
      ? [
          ...statusSteps.slice(0, 4),
          { status: 'out-for-delivery' as OrderStatus, label: 'Out for Delivery' },
          { status: 'delivered' as OrderStatus, label: 'Delivered' },
        ]
      : statusSteps;

  const currentIdx = steps.findIndex((s) => s.status === currentStatus);

  return (
    <div className="space-y-0">
      {steps.map((step, idx) => {
        const event = timeline.find((e) => e.status === step.status);
        const isComplete = idx <= currentIdx;
        const isCurrent = idx === currentIdx;

        return (
          <div key={step.status} className="flex gap-4">
            <div className="flex flex-col items-center">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: idx * 0.1 }}
                className={cn(
                  'flex h-8 w-8 items-center justify-center rounded-full border-2',
                  isComplete
                    ? 'border-violet-600 bg-violet-600 text-white'
                    : 'border-muted bg-muted',
                  isCurrent && 'ring-4 ring-violet-600/20',
                )}
              >
                {isComplete ? <Check className="h-4 w-4" /> : <Circle className="h-3 w-3" />}
              </motion.div>
              {idx < steps.length - 1 && (
                <div
                  className={cn(
                    'h-12 w-0.5',
                    isComplete ? 'bg-violet-600' : 'bg-muted',
                  )}
                />
              )}
            </div>
            <div className="pb-8">
              <p className={cn('font-medium', isCurrent && 'text-violet-600')}>{step.label}</p>
              {event && (
                <p className="text-xs text-muted-foreground">
                  {new Date(event.timestamp).toLocaleString()}
                </p>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function useOrderPolling(orderId: string, interval = 5000) {
  const [order, setOrder] = useState<import('@/types').Order | null>(null);

  useEffect(() => {
    const fetchOrder = async () => {
      const res = await fetch(`/api/orders/${orderId}`);
      if (res.ok) {
        const data = await res.json();
        setOrder(data.order);
      }
    };
    fetchOrder();
    const timer = setInterval(fetchOrder, interval);
    return () => clearInterval(timer);
  }, [orderId, interval]);

  return order;
}

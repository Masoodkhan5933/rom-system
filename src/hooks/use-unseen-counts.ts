'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/contexts/auth-context';
import { createClient, hasSupabaseConfig } from '@/lib/supabase/client';
import { EMPTY_UNSEEN, syncUnseenCounts, type UnseenBucket } from '@/lib/unseen-orders';
import type { Order } from '@/types';

export function useUnseenCounts(enabled = true) {
  const { user } = useAuth();
  const pathname = usePathname();
  const [counts, setCounts] = useState<Record<UnseenBucket, number>>(EMPTY_UNSEEN);

  useEffect(() => {
    if (!enabled || !user) {
      setCounts(EMPTY_UNSEEN);
      return;
    }

    let cancelled = false;

    const load = () => {
      fetch('/api/orders')
        .then((r) => r.json())
        .then((data) => {
          if (cancelled) return;
          const orders = (data.orders ?? []) as Order[];
          setCounts(syncUnseenCounts(user.id, user.role, pathname, orders));
        })
        .catch(() => {
          if (!cancelled) setCounts(EMPTY_UNSEEN);
        });
    };

    load();
    const interval = setInterval(load, 8000);

    const channel = hasSupabaseConfig()
      ? createClient()
          .channel(`unseen-orders-${user.id}-${Math.random().toString(36).slice(2)}`)
          .on('postgres_changes', { event: '*', schema: 'public', table: 'orders' }, () => load())
          .subscribe()
      : null;

    return () => {
      cancelled = true;
      clearInterval(interval);
      if (channel) {
        try {
          createClient().removeChannel(channel);
        } catch {
          /* ignore */
        }
      }
    };
  }, [enabled, user?.id, user?.role, pathname]);

  return counts;
}

'use client';

import { useCallback, useEffect, useState } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { PageHeader } from '@/components/shared/PageHeader';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import type { RestaurantTable, TableStatus } from '@/types';
import { toast } from 'sonner';
import { createClient, hasSupabaseConfig } from '@/lib/supabase/client';

const statuses: TableStatus[] = ['available', 'occupied', 'reserved', 'cleaning'];

export default function StaffTablesPage() {
  const [tables, setTables] = useState<RestaurantTable[]>([]);

  const load = useCallback(() => {
    fetch('/api/settings?resource=tables')
      .then((r) => r.json())
      .then((d) => setTables(d.tables ?? []));
  }, []);

  useEffect(() => {
    load();
    if (!hasSupabaseConfig()) return;
    const supabase = createClient();
    const channel = supabase
      .channel('tables')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'restaurant_tables' },
        () => load(),
      )
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [load]);

  const cycleStatus = async (table: RestaurantTable) => {
    const idx = statuses.indexOf(table.status);
    const next = statuses[(idx + 1) % statuses.length];
    const res = await fetch('/api/settings', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'table',
        id: table.id,
        status: next,
        currentOrderId: next === 'available' ? null : table.currentOrderId,
      }),
    });
    if (!res.ok) {
      toast.error('Update failed');
      return;
    }
    toast.success(`Table ${table.number} → ${next}`);
    load();
  };

  return (
    <DashboardLayout role="waiter">
      <PageHeader
        title="Table Management"
        description="Tap a table to cycle status (live from database)"
      />
      <div className="grid grid-cols-3 gap-4 sm:grid-cols-4 lg:grid-cols-6">
        {tables.map((table) => (
          <button
            key={table.id}
            onClick={() => cycleStatus(table)}
            className={cn(
              'flex aspect-square flex-col items-center justify-center rounded-2xl border-2 transition-all',
              table.status === 'occupied' && 'border-red-300 bg-red-50 dark:bg-red-950/20',
              table.status === 'reserved' && 'border-amber-300 bg-amber-50 dark:bg-amber-950/20',
              table.status === 'available' &&
                'border-emerald-300 bg-emerald-50 dark:bg-emerald-950/20',
              table.status === 'cleaning' && 'border-slate-300 bg-slate-50 dark:bg-slate-950/20',
            )}
          >
            <span className="text-2xl font-bold">{table.number}</span>
            <Badge variant="outline" className="mt-2 capitalize">
              {table.status}
            </Badge>
            <span className="mt-1 text-[10px] text-muted-foreground">{table.seats} seats</span>
          </button>
        ))}
        {!tables.length && (
          <p className="col-span-full text-sm text-muted-foreground">
            No tables yet — run supabase/seed.sql after connecting Supabase.
          </p>
        )}
      </div>
    </DashboardLayout>
  );
}

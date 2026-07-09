'use client';

import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { PageHeader } from '@/components/shared/PageHeader';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

const tables = Array.from({ length: 12 }, (_, i) => ({
  number: i + 1,
  status: i % 3 === 0 ? 'occupied' : i % 3 === 1 ? 'reserved' : 'available',
}));

export default function StaffTablesPage() {
  return (
    <DashboardLayout role="waiter">
      <PageHeader title="Table Management" description="View and manage table assignments" />
      <div className="grid grid-cols-3 gap-4 sm:grid-cols-4 lg:grid-cols-6">
        {tables.map((table) => (
          <div
            key={table.number}
            className={cn(
              'flex aspect-square flex-col items-center justify-center rounded-2xl border-2 transition-all',
              table.status === 'occupied' && 'border-red-300 bg-red-50 dark:bg-red-950/20',
              table.status === 'reserved' && 'border-amber-300 bg-amber-50 dark:bg-amber-950/20',
              table.status === 'available' && 'border-emerald-300 bg-emerald-50 dark:bg-emerald-950/20',
            )}
          >
            <span className="text-2xl font-bold">{table.number}</span>
            <Badge variant="outline" className="mt-2 capitalize">{table.status}</Badge>
          </div>
        ))}
      </div>
    </DashboardLayout>
  );
}

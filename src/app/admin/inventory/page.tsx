'use client';

import { useEffect, useState } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { PageHeader } from '@/components/shared/PageHeader';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { cn } from '@/lib/utils';
import type { Ingredient } from '@/types';

export default function AdminInventoryPage() {
  const [ingredients, setIngredients] = useState<Ingredient[]>([]);

  useEffect(() => {
    fetch('/api/inventory').then((r) => r.json()).then((d) => setIngredients(d.ingredients ?? []));
  }, []);

  return (
    <DashboardLayout role="admin">
      <PageHeader title="Inventory Management" description="Track stock levels and expiry dates" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {ingredients.map((ing) => {
          const pct = Math.min(100, (ing.quantity / (ing.minStock * 2)) * 100);
          const isLow = ing.quantity <= ing.minStock;
          return (
            <div key={ing.id} className={cn('rounded-2xl border bg-card/60 p-5 backdrop-blur-sm', isLow ? 'border-red-300 ring-1 ring-red-200' : 'border-white/10')}>
              <div className="flex items-center justify-between">
                <p className="font-semibold">{ing.name}</p>
                {isLow && <Badge variant="destructive">Low Stock</Badge>}
              </div>
              <p className="mt-1 text-2xl font-bold">{ing.quantity} <span className="text-sm font-normal text-muted-foreground">{ing.unit}</span></p>
              <Progress value={pct} className="mt-3" />
              <div className="mt-2 flex justify-between text-xs text-muted-foreground">
                <span>Min: {ing.minStock} {ing.unit}</span>
                {ing.expiryDate && <span>Expires: {ing.expiryDate}</span>}
              </div>
              {ing.supplier && <p className="mt-1 text-xs text-muted-foreground">Supplier: {ing.supplier}</p>}
            </div>
          );
        })}
      </div>
    </DashboardLayout>
  );
}

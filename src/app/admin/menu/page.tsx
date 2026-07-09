'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { PageHeader } from '@/components/shared/PageHeader';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { formatPrice } from '@/lib/config';
import type { MenuItem } from '@/types';
import { toast } from 'sonner';

export default function AdminMenuPage() {
  const [items, setItems] = useState<MenuItem[]>([]);

  const load = () => fetch('/api/menu?all=true').then((r) => r.json()).then((d) => setItems(d.items ?? []));
  useEffect(() => { load(); }, []);

  const toggleAvailability = async (id: string, isAvailable: boolean) => {
    await fetch(`/api/menu/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isAvailable }),
    });
    toast.success('Menu item updated');
    load();
  };

  return (
    <DashboardLayout role="admin">
      <PageHeader title="Menu Management" description="Manage dishes, pricing, and availability" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => (
          <div key={item.id} className="flex gap-4 rounded-2xl border border-white/10 bg-card/60 p-4 backdrop-blur-sm">
            <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl">
              <Image src={item.image} alt={item.name} fill className="object-cover" />
            </div>
            <div className="flex-1">
              <div className="flex items-start justify-between">
                <div>
                  <p className="font-semibold">{item.name}</p>
                  <p className="text-sm font-medium text-violet-600">{formatPrice(item.basePrice)}</p>
                </div>
                <div className="flex gap-1">
                  {item.isPopular && <Badge variant="secondary">Popular</Badge>}
                  {item.isFeatured && <Badge>Featured</Badge>}
                </div>
              </div>
              <div className="mt-2 flex items-center gap-2">
                <Switch checked={item.isAvailable} onCheckedChange={(v) => toggleAvailability(item.id, v)} />
                <span className="text-xs text-muted-foreground">{item.isAvailable ? 'Available' : 'Unavailable'}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </DashboardLayout>
  );
}

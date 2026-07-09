'use client';

import { useEffect, useState } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { PageHeader } from '@/components/shared/PageHeader';
import { MenuItemCard } from '@/features/menu/MenuItemCard';
import { EmptyState } from '@/components/shared/EmptyState';
import { Heart } from 'lucide-react';
import type { MenuItem } from '@/types';

export default function FavoritesPage() {
  const [items, setItems] = useState<MenuItem[]>([]);
  const [favoriteIds, setFavoriteIds] = useState<string[]>([]);

  useEffect(() => {
    Promise.all([
      fetch('/api/menu').then((r) => r.json()),
      fetch('/api/customer?action=favorites').then((r) => r.json()),
    ]).then(([menuData, favData]) => {
      setFavoriteIds(favData.favoriteItemIds ?? []);
      setItems(menuData.items.filter((i: MenuItem) => favData.favoriteItemIds?.includes(i.id)));
    });
  }, []);

  return (
    <DashboardLayout role="customer">
      <PageHeader title="Favorite Items" description="Your saved dishes for quick reordering" />
      {items.length === 0 ? (
        <EmptyState icon={Heart} title="No favorites yet" description="Heart items from the menu to save them here." actionLabel="Browse Menu" onAction={() => window.location.href = '/menu'} />
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item, i) => <MenuItemCard key={item.id} item={item} index={i} />)}
        </div>
      )}
    </DashboardLayout>
  );
}

'use client';

import { useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import { MenuItemCard } from '@/features/menu/MenuItemCard';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import type { MenuCategory, MenuItem, Restaurant } from '@/types';

export function MenuBrowser({ initialRestaurantId = '' }: { initialRestaurantId?: string }) {
  const [categories, setCategories] = useState<MenuCategory[]>([]);
  const [items, setItems] = useState<MenuItem[]>([]);
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [restaurantId, setRestaurantId] = useState(initialRestaurantId);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/restaurants')
      .then((r) => r.json())
      .then((data) => setRestaurants(data.restaurants ?? []));
  }, []);

  useEffect(() => {
    const params = new URLSearchParams();
    if (restaurantId) params.set('restaurantId', restaurantId);
    if (search) params.set('search', search);

    setLoading(true);
    fetch(`/api/menu?${params}`)
      .then((r) => r.json())
      .then((data) => {
        setCategories(data.categories ?? []);
        setItems(data.items ?? []);
      })
      .finally(() => setLoading(false));
  }, [search, restaurantId]);

  const categoryById = new Map(categories.map((cat) => [cat.id, cat]));
  const groups = new Map<
    string,
    { key: string; name: string; description?: string; sortOrder: number; items: MenuItem[] }
  >();
  for (const item of items) {
    const category = categoryById.get(item.categoryId);
    const name = category?.name?.trim() || 'Other';
    const key = name.toLowerCase();
    const existing = groups.get(key);
    if (!existing) {
      groups.set(key, {
        key,
        name,
        description: category?.description,
        sortOrder: category?.sortOrder ?? 999,
        items: [item],
      });
      continue;
    }
    existing.items.push(item);
    existing.sortOrder = Math.min(existing.sortOrder, category?.sortOrder ?? 999);
    if (existing.description && category?.description && existing.description !== category.description) {
      existing.description = undefined;
    }
  }
  const sections = [...groups.values()].sort(
    (a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name),
  );
  const visibleSections = selectedCategory
    ? sections.filter((section) => section.key === selectedCategory)
    : sections;

  return (
    <>
      <div className="mb-6 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search dishes or a restaurant..."
            className="pl-10"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select
          aria-label="Filter by restaurant"
          className="h-8 rounded-lg border border-input bg-transparent px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:bg-input/30"
          value={restaurantId}
          onChange={(e) => {
            setRestaurantId(e.target.value);
            setSelectedCategory('');
          }}
        >
          <option value="">All restaurants</option>
          {restaurants.map((restaurant) => (
            <option key={restaurant.id} value={restaurant.id}>
              {restaurant.name}
            </option>
          ))}
        </select>
      </div>

      <div className="mb-8 flex flex-wrap gap-2">
        <Badge
          variant={!selectedCategory ? 'default' : 'outline'}
          className={cn('cursor-pointer px-4 py-1.5', !selectedCategory && 'bg-violet-600')}
          onClick={() => setSelectedCategory('')}
        >
          All
        </Badge>
        {sections.map((section) => (
          <Badge
            key={section.key}
            variant={selectedCategory === section.key ? 'default' : 'outline'}
            className={cn('cursor-pointer px-4 py-1.5', selectedCategory === section.key && 'bg-violet-600')}
            onClick={() => setSelectedCategory(section.key)}
          >
            {section.name}
          </Badge>
        ))}
      </div>

      {loading ? (
        <p className="py-20 text-center text-muted-foreground">Loading menu...</p>
      ) : items.length === 0 ? (
        <p className="py-20 text-center text-muted-foreground">No dishes found. Try another search or restaurant.</p>
      ) : (
        <div className="space-y-12">
          {visibleSections.map((section) => (
            <section key={section.key}>
              <div className="mb-4">
                <h2 className="text-2xl font-bold">{section.name}</h2>
                {section.description && (
                  <p className="text-sm text-muted-foreground">{section.description}</p>
                )}
              </div>
              <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,16rem),1fr))] gap-5">
                {section.items.map((item, i) => (
                  <MenuItemCard key={item.id} item={item} index={i} />
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </>
  );
}

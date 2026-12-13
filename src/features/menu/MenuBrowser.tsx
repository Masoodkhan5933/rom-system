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
    if (selectedCategory) params.set('categoryId', selectedCategory);
    if (search) params.set('search', search);

    setLoading(true);
    fetch(`/api/menu?${params}`)
      .then((r) => r.json())
      .then((data) => {
        setCategories(data.categories ?? []);
        setItems(data.items ?? []);
      })
      .finally(() => setLoading(false));
  }, [selectedCategory, search, restaurantId]);

  const sections = selectedCategory
    ? categories.filter((cat) => cat.id === selectedCategory)
    : categories;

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
        {categories.map((cat) => (
          <Badge
            key={cat.id}
            variant={selectedCategory === cat.id ? 'default' : 'outline'}
            className={cn('cursor-pointer px-4 py-1.5', selectedCategory === cat.id && 'bg-violet-600')}
            onClick={() => setSelectedCategory(cat.id)}
          >
            {cat.name}
          </Badge>
        ))}
      </div>

      {loading ? (
        <p className="py-20 text-center text-muted-foreground">Loading menu...</p>
      ) : items.length === 0 ? (
        <p className="py-20 text-center text-muted-foreground">No dishes found. Try another search or restaurant.</p>
      ) : (
        <div className="space-y-12">
          {sections.map((cat) => {
            const sectionItems = items.filter((item) => item.categoryId === cat.id);
            if (!sectionItems.length) return null;
            return (
              <section key={cat.id}>
                <div className="mb-4">
                  <h2 className="text-2xl font-bold">{cat.name}</h2>
                  {cat.description && (
                    <p className="text-sm text-muted-foreground">{cat.description}</p>
                  )}
                </div>
                <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,16rem),1fr))] gap-5">
                  {sectionItems.map((item, i) => (
                    <MenuItemCard key={item.id} item={item} index={i} />
                  ))}
                </div>
              </section>
            );
          })}
          {items.some((item) => !categories.some((cat) => cat.id === item.categoryId)) && (
            <section>
              <h2 className="mb-4 text-2xl font-bold">Other</h2>
              <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,16rem),1fr))] gap-5">
                {items
                  .filter((item) => !categories.some((cat) => cat.id === item.categoryId))
                  .map((item, i) => (
                    <MenuItemCard key={item.id} item={item} index={i} />
                  ))}
              </div>
            </section>
          )}
        </div>
      )}
    </>
  );
}

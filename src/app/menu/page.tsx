'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import MarketingNavbar from '@/components/layout/MarketingNavbar';
import MarketingFooter from '@/components/layout/MarketingFooter';
import { MenuItemCard } from '@/features/menu/MenuItemCard';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Search, Filter } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { MenuCategory, MenuItem, Restaurant } from '@/types';
import { useCartStore } from '@/stores/cart-store';
import Link from 'next/link';

function MenuContent() {
  const searchParams = useSearchParams();
  const restaurantId = searchParams.get('restaurant') ?? '';
  const setRestaurant = useCartStore((s) => s.setRestaurant);
  const initialCategory = searchParams.get('category') ?? '';
  const [categories, setCategories] = useState<MenuCategory[]>([]);
  const [items, setItems] = useState<MenuItem[]>([]);
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [search, setSearch] = useState('');
  const [showPopular, setShowPopular] = useState(false);

  useEffect(() => {
    fetch('/api/restaurants')
      .then((r) => r.json())
      .then((data) => setRestaurants(data.restaurants ?? []));
  }, []);

  useEffect(() => {
    const chosen = restaurants.find((restaurant) => restaurant.id === restaurantId);
    if (chosen) setRestaurant(chosen.id, chosen.name);
  }, [restaurantId, restaurants, setRestaurant]);

  useEffect(() => {
    if (!restaurantId && restaurants.length > 0) return;
    const params = new URLSearchParams();
    if (restaurantId) params.set('restaurantId', restaurantId);
    if (selectedCategory) params.set('categoryId', selectedCategory);
    if (search) params.set('search', search);
    if (showPopular) params.set('popular', 'true');

    fetch(`/api/menu?${params}`)
      .then((r) => r.json())
      .then((data) => {
        setCategories(data.categories ?? []);
        setItems(data.items ?? []);
      });
  }, [selectedCategory, search, showPopular, restaurantId, restaurants.length]);

  if (!restaurantId && restaurants.length > 0) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {restaurants.map((restaurant) => (
          <Link
            key={restaurant.id}
            href={`/menu?restaurant=${restaurant.id}`}
            className="rounded-2xl border border-border/60 bg-card p-5 transition hover:border-violet-500"
          >
            <h2 className="text-xl font-bold">{restaurant.name}</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {[restaurant.cuisine, restaurant.city].filter(Boolean).join(' · ') || 'Restaurant'}
            </p>
            {restaurant.description && (
              <p className="mt-3 line-clamp-2 text-sm">{restaurant.description}</p>
            )}
          </Link>
        ))}
      </div>
    );
  }

  const currentRestaurant = restaurants.find((restaurant) => restaurant.id === restaurantId);

  return (
    <>
      {currentRestaurant && (
        <p className="mb-6 text-sm text-muted-foreground">
          Ordering from <span className="font-medium text-foreground">{currentRestaurant.name}</span>
          {' · '}
          <Link href="/restaurants" className="text-violet-600 hover:underline">Change restaurant</Link>
        </p>
      )}
      <div className="mb-8 flex flex-col gap-4 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search dishes, ingredients, tags..."
            className="pl-10"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Button
          variant={showPopular ? 'default' : 'outline'}
          onClick={() => setShowPopular(!showPopular)}
          className={showPopular ? 'bg-gradient-to-r from-violet-600 to-indigo-600' : ''}
        >
          <Filter className="mr-2 h-4 w-4" />
          Popular
        </Button>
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

      {items.length === 0 ? (
        <p className="py-20 text-center text-muted-foreground">No dishes found. Try adjusting your filters.</p>
      ) : (
        <div className="space-y-12">
          {(selectedCategory ? categories.filter((cat) => cat.id === selectedCategory) : categories).map((cat) => {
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
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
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
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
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

export default function MenuPage() {
  return (
    <>
      <MarketingNavbar />
      <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-10">
          <h1 className="text-4xl font-bold tracking-tight">Order</h1>
          <p className="mt-2 text-lg text-muted-foreground">
            Choose a restaurant, then pick your dishes
          </p>
        </div>
        <Suspense fallback={<div className="py-20 text-center">Loading menu...</div>}>
          <MenuContent />
        </Suspense>
      </main>
      <MarketingFooter />
    </>
  );
}

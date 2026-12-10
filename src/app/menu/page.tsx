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
import type { MenuCategory, MenuItem } from '@/types';

function MenuContent() {
  const searchParams = useSearchParams();
  const initialCategory = searchParams.get('category') ?? '';
  const [categories, setCategories] = useState<MenuCategory[]>([]);
  const [items, setItems] = useState<MenuItem[]>([]);
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [search, setSearch] = useState('');
  const [showPopular, setShowPopular] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams();
    if (selectedCategory) params.set('categoryId', selectedCategory);
    if (search) params.set('search', search);
    if (showPopular) params.set('popular', 'true');

    fetch(`/api/menu?${params}`)
      .then((r) => r.json())
      .then((data) => {
        setCategories(data.categories ?? []);
        setItems(data.items ?? []);
      });
  }, [selectedCategory, search, showPopular]);

  return (
    <>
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
          <h1 className="text-4xl font-bold tracking-tight">Our Menu</h1>
          <p className="mt-2 text-lg text-muted-foreground">
            Explore our carefully crafted dishes made with the finest ingredients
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

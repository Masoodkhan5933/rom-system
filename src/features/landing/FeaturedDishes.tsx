'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { MenuItemCard } from '@/features/menu/MenuItemCard';
import { CategoriesSection } from '@/features/landing/CategoriesSection';
import type { MenuItem, MenuCategory, RestaurantSettings } from '@/types';

export function FeaturedDishes() {
  const [featured, setFeatured] = useState<MenuItem[]>([]);
  const [categories, setCategories] = useState<MenuCategory[]>([]);
  const [settings, setSettings] = useState<Pick<
    RestaurantSettings,
    'featuredTitle' | 'featuredSubtitle'
  > | null>(null);

  useEffect(() => {
    fetch('/api/v1/menu?featured=1&categories=1')
      .then((r) => r.json())
      .then((json) => {
        setFeatured(json.data?.items ?? []);
        setCategories(json.data?.categories ?? []);
      })
      .catch(() => {
        setFeatured([]);
        setCategories([]);
      });

    fetch('/api/settings?resource=settings')
      .then((r) => r.json())
      .then((d) => {
        if (d.settings) {
          setSettings({
            featuredTitle: d.settings.featuredTitle,
            featuredSubtitle: d.settings.featuredSubtitle,
          });
        }
      })
      .catch(() => setSettings(null));
  }, []);

  return (
    <>
      <section className="py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between">
            <div>
              <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
                {settings?.featuredTitle ?? 'Featured Dishes'}
              </h2>
              <p className="mt-3 text-muted-foreground">
                {settings?.featuredSubtitle ?? "Chef's special selections"}
              </p>
            </div>
            <Link href="/menu">
              <Button variant="ghost">
                View All <ArrowRight className="ml-1 h-4 w-4" />
              </Button>
            </Link>
          </div>
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {featured.map((item, i) => (
              <MenuItemCard key={item.id} item={item} index={i} />
            ))}
            {!featured.length && (
              <p className="col-span-full text-sm text-muted-foreground">
                Mark menu items as Featured in Admin → Menu to show them here.
              </p>
            )}
          </div>
        </div>
      </section>
      {categories.length > 0 && <CategoriesSection categories={categories} />}
    </>
  );
}

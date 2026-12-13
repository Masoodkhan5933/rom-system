'use client';

import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import MarketingNavbar from '@/components/layout/MarketingNavbar';
import MarketingFooter from '@/components/layout/MarketingFooter';
import { MenuBrowser } from '@/features/menu/MenuBrowser';

function MenuContent() {
  const searchParams = useSearchParams();
  return <MenuBrowser initialRestaurantId={searchParams.get('restaurant') ?? ''} />;
}

export default function MenuPage() {
  return (
    <>
      <MarketingNavbar />
      <main className="mx-auto w-full max-w-[90rem] px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold tracking-tight">Menu</h1>
          <p className="mt-2 text-lg text-muted-foreground">
            Search dishes, or filter to one restaurant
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

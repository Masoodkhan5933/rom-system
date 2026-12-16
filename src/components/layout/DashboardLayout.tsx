'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ClipboardList, ShoppingBag } from 'lucide-react';
import { DashboardSidebar } from '@/components/layout/DashboardSidebar';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/auth-context';
import { useUnseenCounts } from '@/hooks/use-unseen-counts';
import { useCartStore } from '@/stores/cart-store';
import type { UserRole } from '@/types';

function CustomerHeader() {
  const { user } = useAuth();
  const itemCount = useCartStore((s) => s.itemCount());
  const unseen = useUnseenCounts();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setReady(true);
  }, []);

  if (!user) return null;
  const count = ready ? itemCount : 0;

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-end gap-2 border-b border-white/10 bg-background/80 pl-16 pr-4 backdrop-blur-xl sm:px-6 lg:px-8">
      {count > 0 && (
        <Link href="/checkout">
          <Button size="sm" className="bg-gradient-to-r from-violet-600 to-indigo-600">
            Checkout
          </Button>
        </Link>
      )}
      <Link href="/dashboard/orders">
        <Button variant="ghost" size="icon" className="relative" aria-label="Order updates">
          <ClipboardList className="h-5 w-5" />
          {unseen.customer > 0 && (
            <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-bold text-white">
              {unseen.customer > 99 ? '99+' : unseen.customer}
            </span>
          )}
        </Button>
      </Link>
      <Link href="/cart">
        <Button variant="ghost" size="icon" className="relative" aria-label="Cart">
          <ShoppingBag className="h-5 w-5" />
          {count > 0 && (
            <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-violet-600 text-[10px] font-bold text-white">
              {count}
            </span>
          )}
        </Button>
      </Link>
    </header>
  );
}

export function DashboardLayout({
  children,
  role,
}: {
  children: React.ReactNode;
  role: UserRole;
}) {
  const { user } = useAuth();
  // Always prefer the authenticated role so hardcoded page props cannot escalate nav
  const effectiveRole = user?.role ?? role;

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-violet-50/30 dark:to-violet-950/10">
      <DashboardSidebar role={effectiveRole} />
      <main className="lg:pl-64">
        {effectiveRole === 'customer' && <CustomerHeader />}
        <div className="px-4 py-8 sm:px-6 lg:px-8 lg:py-10">{children}</div>
      </main>
    </div>
  );
}

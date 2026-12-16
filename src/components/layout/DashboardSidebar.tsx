'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  ChefHat,
  LayoutDashboard,
  ClipboardList,
  Users,
  UtensilsCrossed,
  Package,
  Ticket,
  CreditCard,
  Banknote,
  BarChart3,
  Settings,
  LogOut,
  Menu,
  X,
  Flame,
  ConciergeBell,
  Store,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuth } from '@/contexts/auth-context';
import { useUIStore } from '@/stores/ui-store';
import { siteConfig } from '@/lib/config';
import { Button } from '@/components/ui/button';
import { useUnseenCounts } from '@/hooks/use-unseen-counts';
import type { UnseenBucket } from '@/lib/unseen-orders';
import type { UserRole } from '@/types';

const navByRole: Record<string, { href: string; label: string; icon: typeof LayoutDashboard }[]> = {
  customer: [
    { href: '/dashboard', label: 'Menu', icon: UtensilsCrossed },
    { href: '/dashboard/orders', label: 'My Orders', icon: ClipboardList },
    { href: '/dashboard/favorites', label: 'Favorites', icon: Flame },
    { href: '/dashboard/addresses', label: 'Addresses', icon: Package },
    { href: '/dashboard/profile', label: 'Profile', icon: Users },
  ],
  waiter: [
    { href: '/staff', label: 'Active Orders', icon: ClipboardList },
    { href: '/staff/pending', label: 'Pending', icon: ConciergeBell },
    { href: '/staff/completed', label: 'Completed', icon: Package },
    { href: '/staff/tables', label: 'Tables', icon: UtensilsCrossed },
  ],
  kitchen: [
    { href: '/kitchen', label: 'Kitchen Display', icon: Flame },
  ],
  cashier: [
    { href: '/cashier', label: 'Payments', icon: Banknote },
    { href: '/cashier/orders', label: 'Orders', icon: ClipboardList },
  ],
  manager: [
    { href: '/admin', label: 'Overview', icon: LayoutDashboard },
    { href: '/admin/orders', label: 'Orders', icon: ClipboardList },
    { href: '/admin/staff', label: 'Staff', icon: ConciergeBell },
    { href: '/admin/menu', label: 'Menu', icon: UtensilsCrossed },
    { href: '/admin/inventory', label: 'Inventory', icon: Package },
    { href: '/admin/coupons', label: 'Coupons', icon: Ticket },
    { href: '/admin/payments', label: 'Payments', icon: CreditCard },
    { href: '/cashier', label: 'Counter', icon: Banknote },
    { href: '/admin/reports', label: 'Reports', icon: BarChart3 },
    { href: '/admin/settings', label: 'Settings', icon: Settings },
  ],
  admin: [
    { href: '/admin', label: 'Overview', icon: LayoutDashboard },
    { href: '/admin/orders', label: 'Orders', icon: ClipboardList },
    { href: '/admin/staff', label: 'Staff', icon: ConciergeBell },
    { href: '/admin/users', label: 'Users', icon: Users },
    { href: '/admin/menu', label: 'Menu', icon: UtensilsCrossed },
    { href: '/admin/inventory', label: 'Inventory', icon: Package },
    { href: '/admin/coupons', label: 'Coupons', icon: Ticket },
    { href: '/admin/payments', label: 'Payments', icon: CreditCard },
    { href: '/cashier', label: 'Counter', icon: Banknote },
    { href: '/admin/reports', label: 'Reports', icon: BarChart3 },
    { href: '/admin/settings', label: 'Settings', icon: Settings },
  ],
  superadmin: [
    { href: '/admin/restaurants', label: 'Restaurants', icon: Store },
    { href: '/admin', label: 'Overview', icon: LayoutDashboard },
    { href: '/admin/orders', label: 'Orders', icon: ClipboardList },
    { href: '/admin/users', label: 'User management', icon: Users },
    { href: '/admin/menu', label: 'Menu', icon: UtensilsCrossed },
    { href: '/admin/reports', label: 'Reports', icon: BarChart3 },
    { href: '/admin/settings', label: 'Settings', icon: Settings },
  ],
};

function unseenFor(role: UserRole, href: string, counts: Record<UnseenBucket, number>) {
  if (role === 'cashier' && href === '/cashier') return counts.payments;
  if (role === 'cashier' && href === '/cashier/orders') return counts.delivery;
  if (role === 'waiter' && href === '/staff/pending') return counts.waiterPending;
  if (role === 'waiter' && href === '/staff') return counts.waiterReady;
  if (role === 'kitchen' && href === '/kitchen') return counts.kitchen;
  if ((role === 'admin' || role === 'manager' || role === 'superadmin') && href === '/admin/orders') return counts.orders;
  if ((role === 'admin' || role === 'manager') && href === '/cashier') return counts.payments;
  if (role === 'customer' && href === '/dashboard/orders') return counts.customer;
  return 0;
}

export function DashboardSidebar({ role }: { role: UserRole }) {
  const pathname = usePathname();
  const { logout, user } = useAuth();
  const { sidebarOpen, setSidebarOpen } = useUIStore();
  const unseen = useUnseenCounts();
  const links = navByRole[role] ?? navByRole.customer;

  return (
    <>
      <Button
        variant="ghost"
        size="icon"
        className="fixed left-4 top-4 z-50 lg:hidden"
        onClick={() => setSidebarOpen(!sidebarOpen)}
      >
        {sidebarOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
      </Button>

      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-white/10 bg-card/80 backdrop-blur-xl transition-transform lg:translate-x-0',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        <div className="flex h-16 items-center gap-2.5 border-b border-border/50 px-6">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-violet-600 to-indigo-600">
            <ChefHat className="h-4 w-4 text-white" />
          </div>
          <div className="min-w-0">
            <span className="block font-bold">{siteConfig.name}</span>
            {user?.restaurantName && role !== 'superadmin' && role !== 'customer' && (
              <span className="block truncate text-xs text-muted-foreground">{user.restaurantName}</span>
            )}
          </div>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto p-4">
          {links.map((link) => {
            const Icon = link.icon;
            const active = pathname === link.href || (link.href !== '/admin' && link.href !== '/dashboard' && link.href !== '/staff' && link.href !== '/kitchen' && link.href !== '/cashier' && pathname.startsWith(link.href));
            const count = unseenFor(role, link.href, unseen);
            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setSidebarOpen(false)}
                className={cn(
                  'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all',
                  active
                    ? 'bg-gradient-to-r from-violet-600/10 to-indigo-600/10 text-violet-700 dark:text-violet-300'
                    : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                )}
              >
                <Icon className="h-4 w-4" />
                <span className="flex-1">{link.label}</span>
                {count > 0 && (
                  <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-red-600 px-1.5 text-[11px] font-bold text-white">
                    {count > 99 ? '99+' : count}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-border/50 p-4">
          <div className="mb-3 rounded-xl bg-muted/50 px-3 py-2">
            <p className="text-sm font-medium">{user?.firstName} {user?.lastName}</p>
            <p className="text-xs capitalize text-muted-foreground">{user?.role}</p>
          </div>
          <Button variant="ghost" className="w-full justify-start" onClick={() => logout()}>
            <LogOut className="mr-2 h-4 w-4" />
            Sign Out
          </Button>
        </div>
      </aside>

      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}
    </>
  );
}

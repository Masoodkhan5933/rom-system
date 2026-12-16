'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  ChefHat,
  ShoppingBag,
  Menu,
  X,
  User,
  LogOut,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/auth-context';
import { useUnseenCounts } from '@/hooks/use-unseen-counts';
import { useCartStore } from '@/stores/cart-store';
import { siteConfig } from '@/lib/config';
import { cn } from '@/lib/utils';
const navLinks = [
  { href: '/', label: 'Home' },
  { href: '/restaurants', label: 'Restaurants' },
  { href: '/menu', label: 'Menu' },
  { href: '/about', label: 'About' },
  { href: '/contact', label: 'Contact' },
];
export default function MarketingNavbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [ready, setReady] = useState(false);
  const { user, logout } = useAuth();
  const itemCount = useCartStore((s) => s.itemCount());
  const unseen = useUnseenCounts(user?.role === 'customer');
  const orderUpdates = user?.role === 'customer' ? unseen.customer : 0;

  useEffect(() => {
    setReady(true);
  }, []);

  const count = ready && user ? itemCount : 0;
  const showCart = Boolean(user);

  return (
    <nav className="sticky top-0 z-50 border-b border-white/10 bg-background/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-indigo-600 shadow-lg">
            <ChefHat className="h-5 w-5 text-white" />
          </div>
          <span className="text-xl font-bold tracking-tight">{siteConfig.name}</span>
        </Link>

        <div className="hidden items-center gap-1 md:flex">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                'rounded-lg px-4 py-2 text-sm font-medium transition-colors',
                pathname === link.href
                  ? 'bg-violet-50 text-violet-700 dark:bg-violet-950 dark:text-violet-300'
                  : 'text-muted-foreground hover:text-foreground',
              )}
            >
              {link.label}
            </Link>
          ))}
        </div>

        <div className="flex items-center gap-2">
          {showCart && count > 0 && pathname !== '/checkout' && (
            <Link href="/checkout" className="hidden sm:block">
              <Button size="sm" className="bg-gradient-to-r from-violet-600 to-indigo-600">
                Checkout
              </Button>
            </Link>
          )}
          {showCart && (
          <Link href="/cart">
            <Button variant="ghost" size="icon" className="relative">
              <ShoppingBag className="h-5 w-5" />
              {count > 0 && (
                <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-violet-600 text-[10px] font-bold text-white">
                  {count}
                </span>
              )}
            </Button>
          </Link>
          )}

          {user ? (
            <div className="hidden items-center gap-2 sm:flex">
              <Link href="/dashboard">
                <Button variant="outline" size="sm" className="relative">
                  <User className="mr-1.5 h-4 w-4" />
                  Dashboard
                  {orderUpdates > 0 && (
                    <span className="ml-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-600 px-1.5 text-[11px] font-bold text-white">
                      {orderUpdates > 99 ? '99+' : orderUpdates}
                    </span>
                  )}
                </Button>
              </Link>
              <Button variant="ghost" size="icon" onClick={() => logout()}>
                <LogOut className="h-4 w-4" />
              </Button>
            </div>
          ) : (
            <div className="hidden items-center gap-2 sm:flex">
              <Link href="/login">
                <Button variant="ghost" size="sm">Sign In</Button>
              </Link>
              <Link href="/signup">
                <Button size="sm" className="bg-gradient-to-r from-violet-600 to-indigo-600">
                  Get Started
                </Button>
              </Link>
            </div>
          )}

          <Button
            variant="ghost"
            size="icon"
            className="md:hidden"
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </div>
      </div>

      {mobileOpen && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="border-t border-border/50 bg-background/95 px-4 py-4 backdrop-blur-xl md:hidden"
        >
          {showCart && count > 0 && pathname !== '/checkout' && (
            <Link href="/checkout" onClick={() => setMobileOpen(false)} className="mb-2 block">
              <Button className="w-full bg-gradient-to-r from-violet-600 to-indigo-600">Checkout</Button>
            </Link>
          )}
          {showCart && (
            <Link href="/cart" onClick={() => setMobileOpen(false)} className="mb-2 block rounded-lg px-4 py-3 text-sm font-medium hover:bg-muted">
              Cart{count > 0 ? ` (${count})` : ''}
            </Link>
          )}
          {user?.role === 'customer' && (
            <Link
              href="/dashboard/orders"
              onClick={() => setMobileOpen(false)}
              className="mb-1 flex items-center justify-between rounded-lg px-4 py-3 text-sm font-medium hover:bg-muted"
            >
              <span>My Orders</span>
              {orderUpdates > 0 && (
                <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-red-600 px-1.5 text-[11px] font-bold text-white">
                  {orderUpdates > 99 ? '99+' : orderUpdates}
                </span>
              )}
            </Link>
          )}
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMobileOpen(false)}
              className="block rounded-lg px-4 py-3 text-sm font-medium hover:bg-muted"
            >
              {link.label}
            </Link>
          ))}
          {!user && (
            <div className="mt-3 flex gap-2">
              <Link href="/login" className="flex-1" onClick={() => setMobileOpen(false)}>
                <Button variant="outline" className="w-full">Sign In</Button>
              </Link>
              <Link href="/signup" className="flex-1" onClick={() => setMobileOpen(false)}>
                <Button className="w-full bg-gradient-to-r from-violet-600 to-indigo-600">Sign Up</Button>
              </Link>
            </div>
          )}
        </motion.div>
      )}
    </nav>
  );
}

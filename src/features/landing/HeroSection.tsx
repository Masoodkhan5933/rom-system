'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { ArrowRight, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { RestaurantSettings } from '@/types';

export function HeroSection() {
  const [settings, setSettings] = useState<RestaurantSettings | null>(null);

  useEffect(() => {
    fetch('/api/settings?resource=settings')
      .then((r) => r.json())
      .then((d) => setSettings(d.settings ?? null))
      .catch(() => setSettings(null));
  }, []);

  const eyebrow = settings?.heroEyebrow ?? 'Premium Dining Experience';
  const title = settings?.heroTitle ?? 'Taste the Extraordinary';
  const subtitle =
    settings?.heroSubtitle ??
    `${settings?.tagline ?? 'Authentic Pakistani Cuisine'}. Order dine-in, takeaway, or delivery with real-time tracking and seamless payments.`;

  // Split title so the last word can be accented when it looks like "Taste the Extraordinary"
  const titleParts = title.trim().split(/\s+/);
  const accent = titleParts.length > 1 ? titleParts[titleParts.length - 1] : '';
  const lead = titleParts.length > 1 ? titleParts.slice(0, -1).join(' ') : title;

  return (
    <section className="relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-violet-600/10 via-transparent to-indigo-600/10" />
      <div className="absolute -right-32 -top-32 h-96 w-96 rounded-full bg-violet-500/10 blur-3xl" />
      <div className="absolute -bottom-32 -left-32 h-96 w-96 rounded-full bg-indigo-500/10 blur-3xl" />

      <div className="relative mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8 lg:py-32">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mx-auto max-w-3xl text-center"
        >
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-violet-200 bg-violet-50 px-4 py-1.5 text-sm font-medium text-violet-700 dark:border-violet-800 dark:bg-violet-950 dark:text-violet-300">
            <Sparkles className="h-4 w-4" />
            {eyebrow}
          </div>
          <h1 className="text-5xl font-bold tracking-tight sm:text-6xl lg:text-7xl">
            {accent ? (
              <>
                {lead}{' '}
                <span className="bg-gradient-to-r from-violet-600 to-indigo-600 bg-clip-text text-transparent">
                  {accent}
                </span>
              </>
            ) : (
              title
            )}
          </h1>
          <p className="mt-6 text-lg text-muted-foreground sm:text-xl">{subtitle}</p>
          <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Link href="/menu">
              <Button size="lg" className="bg-gradient-to-r from-violet-600 to-indigo-600 px-8">
                Explore Menu
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
            <Link href="/signup">
              <Button size="lg" variant="outline" className="px-8">
                Create Account
              </Button>
            </Link>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

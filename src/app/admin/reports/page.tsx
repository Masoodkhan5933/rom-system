'use client';

import { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { PageHeader } from '@/components/shared/PageHeader';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { formatPrice } from '@/lib/config';
import type { AnalyticsSummary } from '@/types';

export default function AdminReportsPage() {
  const [analytics, setAnalytics] = useState<AnalyticsSummary | null>(null);

  useEffect(() => {
    fetch('/api/analytics').then((r) => r.json()).then((d) => setAnalytics(d.analytics));
  }, []);

  if (!analytics) return <DashboardLayout role="admin"><div className="py-20 text-center">Loading...</div></DashboardLayout>;

  return (
    <DashboardLayout role="admin">
      <PageHeader title="Reports" description="Sales reports and business insights" />
      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="border-white/10 bg-card/60">
          <CardHeader><CardTitle>Revenue by Day</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={analytics.revenueTrend}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" tickFormatter={(v) => v.slice(5)} />
                <YAxis tickFormatter={(v) => `Rs. ${Math.round(Number(v) / 100)}`} />
                <Tooltip formatter={(v) => formatPrice(Number(v))} />
                <Bar dataKey="revenue" fill="#7C3AED" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
        <Card className="border-white/10 bg-card/60">
          <CardHeader><CardTitle>Top Dishes by Revenue</CardTitle></CardHeader>
          <CardContent>
            <div className="space-y-3">
              {analytics.popularDishes.map((dish, i) => (
                <div key={dish.name} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-violet-100 text-sm font-bold text-violet-700">{i + 1}</span>
                    <span className="font-medium">{dish.name}</span>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold">{formatPrice(dish.revenue)}</p>
                    <p className="text-xs text-muted-foreground">{dish.count} orders</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}

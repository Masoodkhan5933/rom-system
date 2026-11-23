'use client';

import { useEffect, useState } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line, PieChart, Pie, Cell,
} from 'recharts';
import { DollarSign, ShoppingCart, Users, AlertTriangle, TrendingUp } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { PageHeader } from '@/components/shared/PageHeader';
import { StockAlertsBanner } from '@/components/shared/StockAlertsBanner';
import { StatCard } from '@/components/shared/StatCard';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { formatPrice } from '@/lib/config';
import type { AnalyticsSummary } from '@/types';

const COLORS = ['#7C3AED', '#4F46E5', '#06B6D4', '#10B981', '#F59E0B'];

export default function AdminDashboard() {
  const [analytics, setAnalytics] = useState<AnalyticsSummary | null>(null);

  useEffect(() => {
    fetch('/api/analytics').then((r) => r.json()).then((d) => setAnalytics(d.analytics));
  }, []);

  if (!analytics) return <DashboardLayout role="admin"><div className="py-20 text-center">Loading...</div></DashboardLayout>;

  return (
    <DashboardLayout role="admin">
      <PageHeader title="Admin Dashboard" description="Business overview and analytics" />
      <StockAlertsBanner />

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-5">
        <StatCard title="Revenue" value={formatPrice(analytics.revenue)} change="+12.5% vs last week" changeType="positive" icon={DollarSign} />
        <StatCard title="Orders" value={String(analytics.orders)} change="+8.3%" changeType="positive" icon={ShoppingCart} />
        <StatCard title="Customers" value={String(analytics.customers)} icon={Users} />
        <StatCard title="Inventory Alerts" value={String(analytics.inventoryAlerts)} changeType={analytics.inventoryAlerts > 0 ? 'negative' : 'neutral'} change={analytics.inventoryAlerts > 0 ? 'Needs attention' : 'All good'} icon={AlertTriangle} />
        <StatCard title="Avg Order Value" value={formatPrice(analytics.averageOrderValue)} icon={TrendingUp} />
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <Card className="border-white/10 bg-card/60 backdrop-blur-sm">
          <CardHeader><CardTitle>Revenue Trend</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={analytics.revenueTrend}>
                <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.9 0 0)" />
                <XAxis dataKey="date" tick={{ fontSize: 12 }} tickFormatter={(v) => v.slice(5)} />
                <YAxis
                  tick={{ fontSize: 12 }}
                  tickFormatter={(v) => `Rs. ${Math.round(Number(v) / 100)}`}
                />
                <Tooltip formatter={(v) => formatPrice(Number(v))} />
                <Line type="monotone" dataKey="revenue" stroke="#7C3AED" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="border-white/10 bg-card/60 backdrop-blur-sm">
          <CardHeader><CardTitle>Orders Per Day</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={analytics.ordersPerDay}>
                <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.9 0 0)" />
                <XAxis dataKey="date" tick={{ fontSize: 12 }} tickFormatter={(v) => v.slice(5)} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="count" fill="#4F46E5" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="border-white/10 bg-card/60 backdrop-blur-sm">
          <CardHeader><CardTitle>Popular Dishes</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie data={analytics.popularDishes} dataKey="count" nameKey="name" cx="50%" cy="50%" outerRadius={100} label={({ name, percent }) => `${name} ${((percent ?? 0) * 100).toFixed(0)}%`}>
                  {analytics.popularDishes.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="border-white/10 bg-card/60 backdrop-blur-sm">
          <CardHeader><CardTitle>Customer Retention</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={analytics.customerRetention}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="returning" fill="#7C3AED" name="Returning" radius={[4, 4, 0, 0]} />
                <Bar dataKey="new" fill="#06B6D4" name="New" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}

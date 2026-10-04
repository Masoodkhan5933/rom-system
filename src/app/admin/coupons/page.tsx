'use client';

import { useEffect, useState } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { PageHeader } from '@/components/shared/PageHeader';
import { Badge } from '@/components/ui/badge';
import type { Coupon } from '@/types';

export default function AdminCouponsPage() {
  const [coupons, setCoupons] = useState<Coupon[]>([]);

  useEffect(() => {
    fetch('/api/coupons').then((r) => r.json()).then((d) => setCoupons(d.coupons ?? []));
  }, []);

  return (
    <DashboardLayout role="admin">
      <PageHeader title="Coupons" description="Manage discount codes and promotions" />
      <div className="space-y-3">
        {coupons.map((coupon) => (
          <div key={coupon.id} className="flex items-center justify-between rounded-2xl border border-white/10 bg-card/60 p-5 backdrop-blur-sm">
            <div>
              <div className="flex items-center gap-2">
                <p className="text-lg font-bold font-mono">{coupon.code}</p>
                <Badge variant={coupon.isActive ? 'default' : 'secondary'}>{coupon.isActive ? 'Active' : 'Inactive'}</Badge>
              </div>
              <p className="text-sm text-muted-foreground">{coupon.description}</p>
            </div>
            <div className="text-right">
              <p className="font-semibold">
                {coupon.discountType === 'percentage'
                  ? `${coupon.discountValue}%`
                  : `Rs. ${Math.round(coupon.discountValue / 100).toLocaleString('en-PK')}`}{' '}
                off
              </p>
              <p className="text-xs text-muted-foreground">Used {coupon.usedCount}/{coupon.maxUses}</p>
            </div>
          </div>
        ))}
      </div>
    </DashboardLayout>
  );
}

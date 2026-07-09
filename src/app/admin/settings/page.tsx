'use client';

import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { PageHeader } from '@/components/shared/PageHeader';
import { Card, CardContent } from '@/components/ui/card';
import { siteConfig } from '@/lib/config';

export default function AdminSettingsPage() {
  return (
    <DashboardLayout role="admin">
      <PageHeader title="Settings" description="Restaurant configuration" />
      <Card className="max-w-lg border-white/10 bg-card/60">
        <CardContent className="space-y-4 p-6">
          <div><p className="text-sm text-muted-foreground">Restaurant Name</p><p className="font-medium">{siteConfig.name}</p></div>
          <div><p className="text-sm text-muted-foreground">Email</p><p className="font-medium">{siteConfig.email}</p></div>
          <div><p className="text-sm text-muted-foreground">Phone</p><p className="font-medium">{siteConfig.phone}</p></div>
          <div><p className="text-sm text-muted-foreground">Address</p><p className="font-medium">{siteConfig.address}</p></div>
          <div><p className="text-sm text-muted-foreground">Tax Rate</p><p className="font-medium">{(siteConfig.taxRate * 100).toFixed(0)}%</p></div>
          <div><p className="text-sm text-muted-foreground">Delivery Fee</p><p className="font-medium">${(siteConfig.deliveryFee / 100).toFixed(2)}</p></div>
          <div><p className="text-sm text-muted-foreground">Opening Hours</p><p className="font-medium">{siteConfig.openingHours}</p></div>
        </CardContent>
      </Card>
    </DashboardLayout>
  );
}

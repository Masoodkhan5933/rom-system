'use client';

import { useEffect, useState } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { PageHeader } from '@/components/shared/PageHeader';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { RestaurantSettings } from '@/types';
import { toast } from 'sonner';

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<RestaurantSettings | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch('/api/settings?resource=settings')
      .then((r) => r.json())
      .then((d) => setSettings(d.settings));
  }, []);

  const save = async () => {
    if (!settings) return;
    setSaving(true);
    try {
      const res = await fetch('/api/settings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'settings', ...settings }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setSettings(data.settings);
      toast.success('Settings saved');
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  if (!settings) {
    return (
      <DashboardLayout role="admin">
        <PageHeader title="Settings" description="Loading..." />
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout role="admin">
      <PageHeader title="Settings" description="Restaurant configuration">
        <Button
          onClick={save}
          disabled={saving}
          className="bg-gradient-to-r from-violet-600 to-indigo-600"
        >
          {saving ? 'Saving...' : 'Save Changes'}
        </Button>
      </PageHeader>
      <Card className="max-w-lg border-white/10 bg-card/60">
        <CardContent className="space-y-4 p-6">
          {(
            [
              ['name', 'Restaurant Name'],
              ['email', 'Email'],
              ['supportEmail', 'Support Email'],
              ['phone', 'Phone'],
              ['address', 'Address'],
              ['openingHours', 'Opening Hours'],
            ] as const
          ).map(([key, label]) => (
            <div key={key}>
              <Label>{label}</Label>
              <Input
                className="mt-1"
                value={settings[key]}
                onChange={(e) => setSettings({ ...settings, [key]: e.target.value })}
              />
            </div>
          ))}
          <div>
            <Label>Tax Rate (e.g. 0.08)</Label>
            <Input
              className="mt-1"
              type="number"
              step="0.01"
              value={settings.taxRate}
              onChange={(e) => setSettings({ ...settings, taxRate: Number(e.target.value) })}
            />
          </div>
          <div>
            <Label>Delivery Fee (cents)</Label>
            <Input
              className="mt-1"
              type="number"
              value={settings.deliveryFee}
              onChange={(e) => setSettings({ ...settings, deliveryFee: Number(e.target.value) })}
            />
          </div>
          <div>
            <Label>Free Delivery Threshold (cents)</Label>
            <Input
              className="mt-1"
              type="number"
              value={settings.freeDeliveryThreshold}
              onChange={(e) =>
                setSettings({ ...settings, freeDeliveryThreshold: Number(e.target.value) })
              }
            />
          </div>
        </CardContent>
      </Card>
    </DashboardLayout>
  );
}

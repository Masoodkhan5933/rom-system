'use client';

import { useEffect, useState } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { PageHeader } from '@/components/shared/PageHeader';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useAuth } from '@/contexts/auth-context';
import { ADMIN_PLUS, can } from '@/lib/rbac/permissions';
import type { Restaurant, RestaurantSettings } from '@/types';
import { toast } from 'sonner';
import { PhoneField } from '@/components/shared/PhoneField';

export default function AdminSettingsPage() {
  const { user } = useAuth();
  const [settings, setSettings] = useState<RestaurantSettings | null>(null);
  const [saving, setSaving] = useState(false);
  const canLanding = can(user?.role, 'landing:manage');
  const canConfigureKitchen = ADMIN_PLUS.includes(user?.role ?? 'customer');

  useEffect(() => {
    Promise.all([
      fetch('/api/settings?resource=settings').then((r) => r.json()),
      fetch('/api/restaurants').then((r) => r.json()),
    ]).then(([settingsData, restaurantsData]) => {
      const next = settingsData.settings as RestaurantSettings | null;
      if (!next) return;
      const mine = ((restaurantsData.restaurants ?? []) as Restaurant[]).find(
        (restaurant) => restaurant.id === user?.restaurantId,
      );
      if (mine?.name) next.name = mine.name;
      setSettings(next);
    });
  }, [user?.restaurantId]);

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
      if (user?.restaurantId && settings.name.trim()) {
        const rename = await fetch('/api/restaurants', {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id: user.restaurantId, name: settings.name.trim() }),
        });
        const renamed = await rename.json();
        if (!rename.ok) throw new Error(renamed.error ?? 'Could not update the restaurant name');
      }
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

      <div className="grid max-w-3xl gap-6">
        {canLanding && (
          <Card className="border-white/10 bg-card/60">
            <CardHeader>
              <CardTitle className="text-lg">Landing page (Superadmin)</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label>Restaurant name</Label>
                <Input
                  className="mt-1"
                  value={settings.name}
                  onChange={(e) => setSettings({ ...settings, name: e.target.value })}
                />
              </div>
              <div>
                <Label>Tagline</Label>
                <Input
                  className="mt-1"
                  value={settings.tagline}
                  onChange={(e) => setSettings({ ...settings, tagline: e.target.value })}
                />
              </div>
              <div>
                <Label>Hero eyebrow</Label>
                <Input
                  className="mt-1"
                  value={settings.heroEyebrow}
                  onChange={(e) => setSettings({ ...settings, heroEyebrow: e.target.value })}
                />
              </div>
              <div>
                <Label>Hero title</Label>
                <Input
                  className="mt-1"
                  value={settings.heroTitle}
                  onChange={(e) => setSettings({ ...settings, heroTitle: e.target.value })}
                />
              </div>
              <div>
                <Label>Hero subtitle</Label>
                <Textarea
                  className="mt-1"
                  value={settings.heroSubtitle}
                  onChange={(e) => setSettings({ ...settings, heroSubtitle: e.target.value })}
                />
              </div>
              <div>
                <Label>Featured section title</Label>
                <Input
                  className="mt-1"
                  value={settings.featuredTitle}
                  onChange={(e) => setSettings({ ...settings, featuredTitle: e.target.value })}
                />
              </div>
              <div>
                <Label>Featured section subtitle</Label>
                <Input
                  className="mt-1"
                  value={settings.featuredSubtitle}
                  onChange={(e) => setSettings({ ...settings, featuredSubtitle: e.target.value })}
                />
              </div>
              <p className="text-xs text-muted-foreground">
                Featured dishes themselves are controlled in Menu → toggle “Landing featured” on
                each item (and upload matching photos there).
              </p>
            </CardContent>
          </Card>
        )}

        <Card className="border-white/10 bg-card/60">
          <CardHeader>
            <CardTitle className="text-lg">Contact & operations</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="restaurant-name">Restaurant name</Label>
              <Input
                id="restaurant-name"
                className="mt-1"
                value={settings.name}
                onChange={(e) => setSettings({ ...settings, name: e.target.value })}
              />
              <p className="mt-1 text-xs text-muted-foreground">
                Shown on the menu, receipts, and this restaurant’s public page. Save to apply it.
              </p>
            </div>
            {(
              [
                ['email', 'Email'],
                ['supportEmail', 'Support Email'],
                ['phone', 'Phone'],
                ['address', 'Address'],
                ['openingHours', 'Opening Hours'],
              ] as const
            ).map(([key, label]) => (
              <div key={key}>
                <Label>{label}</Label>
                {key === 'phone' ? (
                  <PhoneField
                    className="mt-1"
                    value={settings.phone}
                    onChange={(phone) => setSettings({ ...settings, phone })}
                  />
                ) : (
                  <Input
                    className="mt-1"
                    value={settings[key]}
                    onChange={(e) => setSettings({ ...settings, [key]: e.target.value })}
                  />
                )}
              </div>
            ))}
            <div>
              <Label>Tax Rate (e.g. 0.05)</Label>
              <Input
                className="mt-1"
                type="number"
                step="0.01"
                value={settings.taxRate}
                onChange={(e) => setSettings({ ...settings, taxRate: Number(e.target.value) })}
              />
            </div>
            <div>
              <Label>Delivery Fee (paisa)</Label>
              <Input
                className="mt-1"
                type="number"
                value={settings.deliveryFee}
                onChange={(e) => setSettings({ ...settings, deliveryFee: Number(e.target.value) })}
              />
            </div>
            <div>
              <Label>Orders preparing at once</Label>
              <Input
                className="mt-1"
                type="number"
                min={1}
                disabled={!canConfigureKitchen}
                value={settings.maxPreparingOrders ?? 5}
                onChange={(e) =>
                  setSettings({ ...settings, maxPreparingOrders: Number(e.target.value) })
                }
              />
              <p className="mt-1 text-xs text-muted-foreground">
                Kitchen cannot start another order once this many are already preparing.
                {canConfigureKitchen ? '' : ' Only an administrator can change this.'}
              </p>
            </div>
            <div>
              <Label>Free Delivery Threshold (paisa)</Label>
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
      </div>
    </DashboardLayout>
  );
}

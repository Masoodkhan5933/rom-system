'use client';

import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { PageHeader } from '@/components/shared/PageHeader';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Trash2, Plus } from 'lucide-react';
import type { Address } from '@/types';

const emptyForm = {
  label: '',
  line1: '',
  line2: '',
  city: '',
  postcode: '',
  isDefault: false,
};

export default function AddressesPage() {
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState(emptyForm);

  const load = () =>
    fetch('/api/customer?action=addresses')
      .then((r) => r.json())
      .then((d) => setAddresses(d.addresses ?? []));

  useEffect(() => {
    load();
  }, []);

  const handleAdd = async () => {
    if (!form.label.trim() || !form.line1.trim() || !form.city.trim() || !form.postcode.trim()) {
      toast.error('Please fill in label, address, city, and postcode');
      return;
    }
    setSaving(true);
    try {
      const res = await fetch('/api/customer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'address',
          label: form.label.trim(),
          line1: form.line1.trim(),
          line2: form.line2.trim() || undefined,
          city: form.city.trim(),
          postcode: form.postcode.trim(),
          isDefault: form.isDefault,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? 'Failed to save address');
      toast.success('Address saved');
      setShowForm(false);
      setForm(emptyForm);
      load();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Failed to save address');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    const res = await fetch(`/api/customer?addressId=${id}`, { method: 'DELETE' });
    if (!res.ok) {
      toast.error('Failed to remove address');
      return;
    }
    toast.success('Address removed');
    load();
  };

  return (
    <DashboardLayout role="customer">
      <PageHeader title="Saved Addresses" description="Manage your delivery addresses">
        <Button
          type="button"
          onClick={() => setShowForm(!showForm)}
          className="bg-gradient-to-r from-violet-600 to-indigo-600"
        >
          <Plus className="mr-2 h-4 w-4" /> Add Address
        </Button>
      </PageHeader>

      {showForm && (
        <Card className="mb-6 border-white/10 bg-card/60">
          <CardContent className="grid gap-4 p-6 sm:grid-cols-2">
            <div>
              <Label>Label</Label>
              <Input
                placeholder="Home / Office"
                value={form.label}
                onChange={(e) => setForm({ ...form, label: e.target.value })}
                className="mt-1"
              />
            </div>
            <div>
              <Label>City</Label>
              <Input
                placeholder="Islamabad"
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                className="mt-1"
              />
            </div>
            <div className="sm:col-span-2">
              <Label>Address</Label>
              <Input
                placeholder="Street, area, house no."
                value={form.line1}
                onChange={(e) => setForm({ ...form, line1: e.target.value })}
                className="mt-1"
              />
            </div>
            <div>
              <Label>Address line 2 (optional)</Label>
              <Input
                value={form.line2}
                onChange={(e) => setForm({ ...form, line2: e.target.value })}
                className="mt-1"
              />
            </div>
            <div>
              <Label>Postcode</Label>
              <Input
                placeholder="44000"
                value={form.postcode}
                onChange={(e) => setForm({ ...form, postcode: e.target.value })}
                className="mt-1"
              />
            </div>
            <div className="flex items-center gap-2 sm:col-span-2">
              <Checkbox
                id="isDefault"
                checked={form.isDefault}
                onCheckedChange={(v) => setForm({ ...form, isDefault: Boolean(v) })}
              />
              <Label htmlFor="isDefault">Set as default address</Label>
            </div>
            <div className="flex items-end gap-2 sm:col-span-2">
              <Button type="button" onClick={handleAdd} disabled={saving}>
                {saving ? 'Saving...' : 'Save Address'}
              </Button>
              <Button type="button" variant="outline" onClick={() => setShowForm(false)}>
                Cancel
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="space-y-3">
        {addresses.map((addr) => (
          <Card key={addr.id} className="border-white/10 bg-card/60">
            <CardContent className="flex items-center justify-between p-5">
              <div>
                <div className="flex items-center gap-2">
                  <p className="font-semibold">{addr.label}</p>
                  {addr.isDefault && <Badge>Default</Badge>}
                </div>
                <p className="text-sm text-muted-foreground">
                  {addr.line1}
                  {addr.line2 ? `, ${addr.line2}` : ''}, {addr.city} {addr.postcode}
                </p>
              </div>
              <Button variant="ghost" size="icon" onClick={() => handleDelete(addr.id)}>
                <Trash2 className="h-4 w-4 text-destructive" />
              </Button>
            </CardContent>
          </Card>
        ))}
        {!addresses.length && !showForm && (
          <p className="text-sm text-muted-foreground">No saved addresses yet. Add one for delivery orders.</p>
        )}
      </div>
    </DashboardLayout>
  );
}

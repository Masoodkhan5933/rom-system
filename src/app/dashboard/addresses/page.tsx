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
import { Trash2, Plus } from 'lucide-react';
import type { Address } from '@/types';

export default function AddressesPage() {
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ label: '', line1: '', line2: '', city: '', postcode: '', isDefault: false });

  const load = () => fetch('/api/customer?action=addresses').then((r) => r.json()).then((d) => setAddresses(d.addresses ?? []));
  useEffect(() => { load(); }, []);

  const handleAdd = async () => {
    const res = await fetch('/api/customer', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'add-address', data: form }),
    });
    if (res.ok) {
      toast.success('Address added');
      setShowForm(false);
      setForm({ label: '', line1: '', line2: '', city: '', postcode: '', isDefault: false });
      load();
    }
  };

  const handleDelete = async (id: string) => {
    await fetch(`/api/customer?addressId=${id}`, { method: 'DELETE' });
    toast.success('Address removed');
    load();
  };

  return (
    <DashboardLayout role="customer">
      <PageHeader title="Saved Addresses" description="Manage your delivery addresses">
        <Button onClick={() => setShowForm(!showForm)} className="bg-gradient-to-r from-violet-600 to-indigo-600">
          <Plus className="mr-2 h-4 w-4" /> Add Address
        </Button>
      </PageHeader>

      {showForm && (
        <Card className="mb-6 border-white/10 bg-card/60">
          <CardContent className="grid gap-4 p-6 sm:grid-cols-2">
            <div><Label>Label</Label><Input value={form.label} onChange={(e) => setForm({ ...form, label: e.target.value })} className="mt-1" /></div>
            <div><Label>City</Label><Input value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} className="mt-1" /></div>
            <div className="sm:col-span-2"><Label>Address</Label><Input value={form.line1} onChange={(e) => setForm({ ...form, line1: e.target.value })} className="mt-1" /></div>
            <div><Label>Postcode</Label><Input value={form.postcode} onChange={(e) => setForm({ ...form, postcode: e.target.value })} className="mt-1" /></div>
            <div className="flex items-end"><Button onClick={handleAdd}>Save Address</Button></div>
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
                <p className="text-sm text-muted-foreground">{addr.line1}, {addr.city} {addr.postcode}</p>
              </div>
              <Button variant="ghost" size="icon" onClick={() => handleDelete(addr.id)}>
                <Trash2 className="h-4 w-4 text-destructive" />
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </DashboardLayout>
  );
}

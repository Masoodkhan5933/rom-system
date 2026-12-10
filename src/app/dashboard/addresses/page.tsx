'use client';

import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { PageHeader } from '@/components/shared/PageHeader';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { AddressFormModal } from '@/components/addresses/AddressFormModal';
import { Trash2, Plus, Pencil } from 'lucide-react';
import type { Address } from '@/types';

export default function AddressesPage() {
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Address | null>(null);

  const load = () =>
    fetch('/api/customer?action=addresses')
      .then((r) => r.json())
      .then((d) => setAddresses(d.addresses ?? []));

  useEffect(() => {
    load();
  }, []);

  const handleDelete = async (id: string) => {
    if (!confirm('Remove this address?')) return;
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
      <PageHeader title="Saved Addresses" description="Home, office, and other delivery addresses">
        <Button
          type="button"
          onClick={() => {
            setEditing(null);
            setOpen(true);
          }}
          className="bg-gradient-to-r from-violet-600 to-indigo-600"
        >
          <Plus className="mr-2 h-4 w-4" /> Add Address
        </Button>
      </PageHeader>

      <div className="space-y-3">
        {addresses.map((addr) => (
          <Card key={addr.id} className="border-white/10 bg-card/60">
            <CardContent className="flex items-center justify-between gap-3 p-5">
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
              <div className="flex gap-1">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => {
                    setEditing(addr);
                    setOpen(true);
                  }}
                >
                  <Pencil className="h-4 w-4" />
                </Button>
                <Button variant="ghost" size="icon" onClick={() => handleDelete(addr.id)}>
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
        {!addresses.length && (
          <p className="text-sm text-muted-foreground">No saved addresses yet. Add one for delivery orders.</p>
        )}
      </div>

      <AddressFormModal
        open={open}
        onOpenChange={setOpen}
        initial={editing}
        onSaved={() => load()}
      />
    </DashboardLayout>
  );
}

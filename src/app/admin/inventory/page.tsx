'use client';

import { useEffect, useState } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { PageHeader } from '@/components/shared/PageHeader';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { cn } from '@/lib/utils';
import type { Ingredient } from '@/types';
import { toast } from 'sonner';
import { Plus, Pencil, Trash2 } from 'lucide-react';

const empty = {
  name: '',
  unit: 'kg',
  quantity: 0,
  minStock: 0,
  expiryDate: '',
  supplier: '',
};

export default function AdminInventoryPage() {
  const [ingredients, setIngredients] = useState<Ingredient[]>([]);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Ingredient | null>(null);
  const [form, setForm] = useState(empty);

  const load = () =>
    fetch('/api/inventory')
      .then((r) => r.json())
      .then((d) => setIngredients(d.ingredients ?? []));

  useEffect(() => {
    load();
  }, []);

  const save = async () => {
    const payload = {
      ...form,
      expiryDate: form.expiryDate || undefined,
      supplier: form.supplier || undefined,
    };
    const res = await fetch(editing ? `/api/inventory/${editing.id}` : '/api/inventory', {
      method: editing ? 'PATCH' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) {
      toast.error(data.error ?? 'Save failed');
      return;
    }
    toast.success(editing ? 'Updated' : 'Created');
    setOpen(false);
    setEditing(null);
    setForm(empty);
    load();
  };

  const remove = async (id: string) => {
    if (!confirm('Delete ingredient?')) return;
    await fetch(`/api/inventory/${id}`, { method: 'DELETE' });
    toast.success('Deleted');
    load();
  };

  return (
    <DashboardLayout role="admin">
      <PageHeader title="Inventory Management" description="Track stock levels and expiry dates">
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button
              className="bg-gradient-to-r from-violet-600 to-indigo-600"
              onClick={() => {
                setEditing(null);
                setForm(empty);
              }}
            >
              <Plus className="mr-2 h-4 w-4" /> Add Ingredient
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{editing ? 'Edit Ingredient' : 'New Ingredient'}</DialogTitle>
            </DialogHeader>
            <div className="space-y-3">
              <div>
                <Label>Name</Label>
                <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <Label>Qty</Label>
                  <Input
                    type="number"
                    value={form.quantity}
                    onChange={(e) => setForm({ ...form, quantity: Number(e.target.value) })}
                  />
                </div>
                <div>
                  <Label>Min</Label>
                  <Input
                    type="number"
                    value={form.minStock}
                    onChange={(e) => setForm({ ...form, minStock: Number(e.target.value) })}
                  />
                </div>
                <div>
                  <Label>Unit</Label>
                  <Input value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })} />
                </div>
              </div>
              <div>
                <Label>Expiry</Label>
                <Input
                  type="date"
                  value={form.expiryDate}
                  onChange={(e) => setForm({ ...form, expiryDate: e.target.value })}
                />
              </div>
              <div>
                <Label>Supplier</Label>
                <Input
                  value={form.supplier}
                  onChange={(e) => setForm({ ...form, supplier: e.target.value })}
                />
              </div>
              <Button onClick={save} className="w-full bg-gradient-to-r from-violet-600 to-indigo-600">
                Save
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </PageHeader>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {ingredients.map((ing) => {
          const pct = Math.min(100, (ing.quantity / Math.max(ing.minStock * 2, 1)) * 100);
          const isLow = ing.quantity <= ing.minStock;
          return (
            <div
              key={ing.id}
              className={cn(
                'rounded-2xl border bg-card/60 p-5 backdrop-blur-sm',
                isLow ? 'border-red-300 ring-1 ring-red-200' : 'border-white/10',
              )}
            >
              <div className="flex items-center justify-between">
                <p className="font-semibold">{ing.name}</p>
                <div className="flex gap-1">
                  {isLow && <Badge variant="destructive">Low Stock</Badge>}
                  <Button
                    size="icon"
                    variant="ghost"
                    onClick={() => {
                      setEditing(ing);
                      setForm({
                        name: ing.name,
                        unit: ing.unit,
                        quantity: ing.quantity,
                        minStock: ing.minStock,
                        expiryDate: ing.expiryDate ?? '',
                        supplier: ing.supplier ?? '',
                      });
                      setOpen(true);
                    }}
                  >
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button size="icon" variant="ghost" onClick={() => remove(ing.id)}>
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              </div>
              <p className="mt-1 text-2xl font-bold">
                {ing.quantity}{' '}
                <span className="text-sm font-normal text-muted-foreground">{ing.unit}</span>
              </p>
              <Progress value={pct} className="mt-3" />
              <div className="mt-2 flex justify-between text-xs text-muted-foreground">
                <span>
                  Min: {ing.minStock} {ing.unit}
                </span>
                {ing.expiryDate && <span>Expires: {ing.expiryDate}</span>}
              </div>
              {ing.supplier && (
                <p className="mt-1 text-xs text-muted-foreground">Supplier: {ing.supplier}</p>
              )}
            </div>
          );
        })}
      </div>
    </DashboardLayout>
  );
}

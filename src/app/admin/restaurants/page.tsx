'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { PageHeader } from '@/components/shared/PageHeader';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/contexts/auth-context';
import { toast } from 'sonner';
import type { ProfileUser, Restaurant } from '@/types';
import { Pencil, Plus } from 'lucide-react';

const emptyForm = {
  name: '',
  cuisine: '',
  city: '',
  address: '',
  phone: '',
  email: '',
  description: '',
};

export default function AdminRestaurantsPage() {
  const router = useRouter();
  const { user } = useAuth();
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [admins, setAdmins] = useState<ProfileUser[]>([]);
  const [form, setForm] = useState(emptyForm);
  const [adminFor, setAdminFor] = useState<string | null>(null);
  const [adminForm, setAdminForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: 'Demo1234!',
  });
  const [error, setError] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');

  const load = () => {
    fetch('/api/restaurants')
      .then((r) => r.json())
      .then((data) => {
        setRestaurants(data.restaurants ?? []);
        setError(data.error && !(data.restaurants ?? []).length ? data.error : '');
      });
    fetch('/api/users')
      .then((r) => r.json())
      .then((data) => setAdmins((data.users ?? []).filter((person: ProfileUser) => person.role === 'admin')));
  };

  useEffect(() => {
    if (user && user.role !== 'superadmin') router.replace('/admin');
  }, [user, router]);

  useEffect(() => {
    if (user?.role === 'superadmin') load();
  }, [user]);

  const create = async () => {
    const res = await fetch('/api/restaurants', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });
    const data = await res.json();
    if (!res.ok) {
      toast.error(data.error ?? 'Could not add the restaurant');
      return;
    }
    toast.success(`${data.restaurant.name} added`);
    setForm(emptyForm);
    load();
  };

  const createAdmin = async (restaurantId: string) => {
    const res = await fetch('/api/v1/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...adminForm,
        role: 'admin',
        restaurantId,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      toast.error(data.error ?? 'Could not create the admin');
      return;
    }
    toast.success('Restaurant admin created. They can sign in with that email.');
    setAdminFor(null);
    setAdminForm({ firstName: '', lastName: '', email: '', password: 'Demo1234!' });
    load();
  };

  const saveName = async (id: string) => {
    const name = editName.trim();
    if (name.length < 2) {
      toast.error('Restaurant name is required');
      return;
    }
    const res = await fetch('/api/restaurants', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, name }),
    });
    const data = await res.json();
    if (!res.ok) {
      toast.error(data.error ?? 'Could not rename the restaurant');
      return;
    }
    toast.success('Restaurant name updated');
    setEditingId(null);
    load();
  };

  const toggle = async (restaurant: Restaurant) => {
    const res = await fetch('/api/restaurants', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: restaurant.id, isActive: !restaurant.isActive }),
    });
    const data = await res.json();
    if (!res.ok) {
      toast.error(data.error ?? 'Could not update the restaurant');
      return;
    }
    load();
  };

  if (!user || user.role !== 'superadmin') return null;

  return (
    <DashboardLayout role="superadmin">
      <PageHeader
        title="Restaurants"
        description="Add restaurants and give each one an admin. That admin runs the restaurant’s menu, staff, and orders."
      />
      {error && <p className="mb-4 text-sm text-destructive">{error}</p>}

      <div className="mb-8 grid gap-3 rounded-2xl border border-white/10 bg-card/60 p-4 md:grid-cols-2">
        <div>
          <Label>Restaurant name</Label>
          <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        </div>
        <div>
          <Label>Cuisine</Label>
          <Input value={form.cuisine} onChange={(e) => setForm({ ...form, cuisine: e.target.value })} placeholder="Pakistani, Chinese..." />
        </div>
        <div>
          <Label>City</Label>
          <Input value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
        </div>
        <div>
          <Label>Phone</Label>
          <Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
        </div>
        <div className="md:col-span-2">
          <Label>Address</Label>
          <Input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
        </div>
        <div className="md:col-span-2">
          <Label>Short description</Label>
          <Input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
        </div>
        <div>
          <Button onClick={create} className="bg-gradient-to-r from-violet-600 to-indigo-600">
            <Plus className="mr-2 h-4 w-4" /> Add restaurant
          </Button>
        </div>
      </div>

      <div className="space-y-4">
        {restaurants.map((restaurant) => {
          const owners = admins.filter((admin) => admin.restaurantId === restaurant.id);
          return (
            <div key={restaurant.id} className="rounded-2xl border border-white/10 bg-card/60 p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  {editingId === restaurant.id ? (
                    <div className="flex flex-wrap items-center gap-2">
                      <Input value={editName} onChange={(e) => setEditName(e.target.value)} className="max-w-xs" />
                      <Button size="sm" onClick={() => saveName(restaurant.id)}>Save</Button>
                      <Button size="sm" variant="ghost" onClick={() => setEditingId(null)}>Cancel</Button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      <h2 className="text-xl font-bold">{restaurant.name}</h2>
                      <Button
                        size="icon"
                        variant="ghost"
                        aria-label={`Rename ${restaurant.name}`}
                        onClick={() => {
                          setEditingId(restaurant.id);
                          setEditName(restaurant.name);
                        }}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                    </div>
                  )}
                  <p className="text-sm text-muted-foreground">
                    {[restaurant.cuisine, restaurant.city, restaurant.address].filter(Boolean).join(' · ')}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant={restaurant.isActive ? 'default' : 'outline'}>
                    {restaurant.isActive ? 'Open' : 'Hidden'}
                  </Badge>
                  <Button variant="outline" size="sm" onClick={() => toggle(restaurant)}>
                    {restaurant.isActive ? 'Hide' : 'Show'}
                  </Button>
                </div>
              </div>
              <div className="mt-4">
                <p className="text-sm font-medium">Admins</p>
                {owners.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No admin yet.</p>
                ) : (
                  <ul className="mt-1 text-sm">
                    {owners.map((admin) => (
                      <li key={admin.id}>
                        {admin.firstName} {admin.lastName} — {admin.email}
                      </li>
                    ))}
                  </ul>
                )}
                {adminFor === restaurant.id ? (
                  <div className="mt-3 grid gap-2 sm:grid-cols-2">
                    <Input placeholder="First name" value={adminForm.firstName} onChange={(e) => setAdminForm({ ...adminForm, firstName: e.target.value })} />
                    <Input placeholder="Last name" value={adminForm.lastName} onChange={(e) => setAdminForm({ ...adminForm, lastName: e.target.value })} />
                    <Input placeholder="Email" value={adminForm.email} onChange={(e) => setAdminForm({ ...adminForm, email: e.target.value })} />
                    <Input placeholder="Password" value={adminForm.password} onChange={(e) => setAdminForm({ ...adminForm, password: e.target.value })} />
                    <Button onClick={() => createAdmin(restaurant.id)}>Create admin</Button>
                    <Button variant="ghost" onClick={() => setAdminFor(null)}>Cancel</Button>
                  </div>
                ) : (
                  <Button className="mt-3" variant="outline" size="sm" onClick={() => setAdminFor(restaurant.id)}>
                    Add admin
                  </Button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </DashboardLayout>
  );
}

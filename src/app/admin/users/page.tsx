'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { PageHeader } from '@/components/shared/PageHeader';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  assignableRolesFor,
  canManageTarget,
  canManageUsers,
  roleLabels,
} from '@/lib/rbac/permissions';
import { toast } from 'sonner';
import type { ProfileUser, Restaurant, UserRole } from '@/types';
import { Plus, Trash2 } from 'lucide-react';
import { useAuth } from '@/contexts/auth-context';
import { PhoneField } from '@/components/shared/PhoneField';
import { parsePkPhone } from '@/lib/phone';

export default function AdminUsersPage() {
  const router = useRouter();
  const { user: actor } = useAuth();
  const [users, setUsers] = useState<ProfileUser[]>([]);
  const [open, setOpen] = useState(false);
  const assignable = useMemo(
    () => (actor?.role ? assignableRolesFor(actor.role) : []),
    [actor?.role],
  );
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [form, setForm] = useState({
    email: '',
    password: 'Demo1234!',
    firstName: '',
    lastName: '',
    role: 'waiter' as UserRole,
    phone: '',
    restaurantId: '',
  });

  useEffect(() => {
    if (actor && !canManageUsers(actor.role)) {
      router.replace('/admin');
    }
  }, [actor, router]);

  useEffect(() => {
    if (assignable.length && !assignable.includes(form.role)) {
      setForm((f) => ({ ...f, role: assignable[0] }));
    }
  }, [assignable, form.role]);

  const load = () =>
    fetch('/api/users')
      .then((r) => r.json())
      .then((d) => setUsers(d.users ?? []));

  useEffect(() => {
    if (actor && canManageUsers(actor.role)) {
      load();
      if (actor.role === 'superadmin') {
        fetch('/api/restaurants')
          .then((r) => r.json())
          .then((d) => setRestaurants(d.restaurants ?? []));
      }
    }
  }, [actor]);

  const updateRole = async (userId: string, role: UserRole) => {
    const res = await fetch('/api/users', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId, role }),
    });
    const data = await res.json();
    if (!res.ok) {
      toast.error(data.error ?? 'Update failed');
      return;
    }
    toast.success('Role updated');
    load();
  };

  const createUser = async () => {
    let phone: string | undefined;
    if (form.phone.trim() && form.phone.trim() !== '+92') {
      const parsed = parsePkPhone(form.phone, true);
      if (!parsed.ok || !parsed.value) {
        toast.error(parsed.ok ? 'Enter a valid phone number' : parsed.message);
        return;
      }
      phone = parsed.value;
    }
    const res = await fetch('/api/v1/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...form, phone }),
    });
    const data = await res.json();
    if (!res.ok) {
      toast.error(data.error ?? 'Create failed');
      return;
    }
    toast.success('User created');
    setOpen(false);
    load();
  };

  const remove = async (id: string) => {
    if (!confirm('Delete this user? This cannot be undone.')) return;
    const res = await fetch(`/api/users?id=${id}`, { method: 'DELETE' });
    const data = await res.json();
    if (!res.ok) {
      toast.error(data.error ?? 'Delete failed');
      return;
    }
    toast.success('User deleted');
    load();
  };

  if (!actor || !canManageUsers(actor.role)) {
    return null;
  }

  return (
    <DashboardLayout role="admin">
      <PageHeader
        title="User Management"
        description={
          actor.role === 'superadmin'
            ? 'Manage admins, managers, and staff. Superadmins are never listed for others.'
            : 'Manage managers and staff. Admins and Superadmins are hidden and protected.'
        }
      >
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button className="bg-gradient-to-r from-violet-600 to-indigo-600">
              <Plus className="mr-2 h-4 w-4" /> Add Staff User
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create user</DialogTitle>
            </DialogHeader>
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <Label>First name</Label>
                  <Input
                    value={form.firstName}
                    onChange={(e) => setForm({ ...form, firstName: e.target.value })}
                  />
                </div>
                <div>
                  <Label>Last name</Label>
                  <Input
                    value={form.lastName}
                    onChange={(e) => setForm({ ...form, lastName: e.target.value })}
                  />
                </div>
              </div>
              <div>
                <Label>Email</Label>
                <Input
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                />
              </div>
              <div>
                <Label>Phone (optional)</Label>
                <PhoneField value={form.phone} onChange={(phone) => setForm({ ...form, phone })} />
              </div>
              <div>
                <Label>Password</Label>
                <Input
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                />
              </div>
              {actor.role === 'superadmin' && form.role !== 'customer' && (
                <div>
                  <Label>Restaurant</Label>
                  <Select
                    value={form.restaurantId}
                    onValueChange={(restaurantId) => setForm({ ...form, restaurantId })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Choose a restaurant" />
                    </SelectTrigger>
                    <SelectContent>
                      {restaurants.map((restaurant) => (
                        <SelectItem key={restaurant.id} value={restaurant.id}>
                          {restaurant.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}
              <div>
                <Label>Role</Label>
                <Select
                  value={form.role}
                  onValueChange={(v) => setForm({ ...form, role: v as UserRole })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {assignable.map((value) => (
                      <SelectItem key={value} value={value}>
                        {roleLabels[value]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <Button
                onClick={createUser}
                className="w-full bg-gradient-to-r from-violet-600 to-indigo-600"
              >
                Create
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </PageHeader>
      <div className="overflow-x-auto rounded-2xl border border-white/10 bg-card/60 backdrop-blur-sm">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b text-left text-muted-foreground">
              <th className="p-4">Name</th>
              <th className="p-4">Email</th>
              <th className="p-4">Role</th>
              {actor.role === 'superadmin' && <th className="p-4">Restaurant</th>}
              <th className="p-4" />
            </tr>
          </thead>
          <tbody>
            {users.map((user) => {
              const manageable = canManageTarget(actor.role, user.role);
              const isSelf = user.id === actor.id;
              return (
                <tr key={user.id} className="border-b border-border/30">
                  <td className="p-4 font-medium">
                    {user.firstName} {user.lastName}
                    {isSelf ? (
                      <span className="ml-2 text-xs text-muted-foreground">(you)</span>
                    ) : null}
                  </td>
                  <td className="p-4">{user.email}</td>
                  <td className="p-4">
                    {manageable && !isSelf ? (
                      <Select
                        value={user.role}
                        onValueChange={(v) => updateRole(user.id, v as UserRole)}
                      >
                        <SelectTrigger className="w-44">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {assignable.map((value) => (
                            <SelectItem key={value} value={value}>
                              {roleLabels[value]}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    ) : (
                      <Badge variant="secondary">{roleLabels[user.role]}</Badge>
                    )}
                  </td>
                  {actor.role === 'superadmin' && (
                    <td className="p-4">{user.restaurantName ?? '—'}</td>
                  )}
                  <td className="p-4">
                    {manageable && !isSelf ? (
                      <Button size="icon" variant="ghost" onClick={() => remove(user.id)}>
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    ) : null}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </DashboardLayout>
  );
}

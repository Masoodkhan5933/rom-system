'use client';

import { useEffect, useState } from 'react';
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
import { roleLabels } from '@/lib/config';
import { toast } from 'sonner';
import type { ProfileUser, UserRole } from '@/types';
import { Plus, Trash2 } from 'lucide-react';
import { useAuth } from '@/contexts/auth-context';

export default function AdminUsersPage() {
  const { user: actor } = useAuth();
  const [users, setUsers] = useState<ProfileUser[]>([]);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    email: '',
    password: 'Demo1234!',
    firstName: '',
    lastName: '',
    role: 'waiter' as UserRole,
  });

  const load = () =>
    fetch('/api/users')
      .then((r) => r.json())
      .then((d) => setUsers(d.users ?? []));
  useEffect(() => {
    load();
  }, []);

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
    const res = await fetch('/api/v1/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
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
    if (!confirm('Delete this user?')) return;
    const res = await fetch(`/api/users?id=${id}`, { method: 'DELETE' });
    const data = await res.json();
    if (!res.ok) {
      toast.error(data.error ?? 'Delete failed');
      return;
    }
    toast.success('User deleted');
    load();
  };

  return (
    <DashboardLayout role="admin">
      <PageHeader title="User Management" description="RBAC — assign roles securely">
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
                <Label>Password</Label>
                <Input
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                />
              </div>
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
                    {Object.entries(roleLabels)
                      .filter(([value]) =>
                        actor?.role === 'superadmin' ? true : !['superadmin', 'admin'].includes(value),
                      )
                      .map(([value, label]) => (
                        <SelectItem key={value} value={value}>
                          {label}
                        </SelectItem>
                      ))}
                  </SelectContent>
                </Select>
              </div>
              <Button onClick={createUser} className="w-full bg-gradient-to-r from-violet-600 to-indigo-600">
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
              <th className="p-4">Wallet</th>
              <th className="p-4" />
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.id} className="border-b border-border/30">
                <td className="p-4 font-medium">
                  {user.firstName} {user.lastName}
                </td>
                <td className="p-4">{user.email}</td>
                <td className="p-4">
                  <Select
                    value={user.role}
                    onValueChange={(v) => updateRole(user.id, v as UserRole)}
                  >
                    <SelectTrigger className="w-40">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.entries(roleLabels).map(([value, label]) => (
                        <SelectItem key={value} value={value}>
                          {label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </td>
                <td className="p-4">
                  <Badge variant="secondary">
                    Rs. {Math.round(user.walletBalance / 100).toLocaleString('en-PK')}
                  </Badge>
                </td>
                <td className="p-4">
                  <Button size="icon" variant="ghost" onClick={() => remove(user.id)}>
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </DashboardLayout>
  );
}

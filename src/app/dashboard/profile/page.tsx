'use client';

import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { PageHeader } from '@/components/shared/PageHeader';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { useAuth } from '@/contexts/auth-context';
import { PhoneField } from '@/components/shared/PhoneField';
import { parsePkPhone } from '@/lib/phone';

export default function ProfilePage() {
  const { user, refresh } = useAuth();
  const [firstName, setFirstName] = useState(user?.firstName ?? '');
  const [lastName, setLastName] = useState(user?.lastName ?? '');
  const [phone, setPhone] = useState(user?.phone ?? '');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user?.phone) setPhone(user.phone);
    if (user?.firstName) setFirstName(user.firstName);
    if (user?.lastName) setLastName(user.lastName);
  }, [user]);

  const handleSave = async () => {
    const phoneCheck = parsePkPhone(phone, true);
    if (!phoneCheck.ok || !phoneCheck.value) {
      toast.error(phoneCheck.ok ? 'Phone number is required' : phoneCheck.message);
      return;
    }
    setLoading(true);
    const res = await fetch('/api/customer', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ firstName, lastName, phone: phoneCheck.value }),
    });
    const data = await res.json();
    if (res.ok) {
      toast.success('Profile updated');
      refresh();
    } else {
      toast.error(data.error ?? 'Could not update profile');
    }
    setLoading(false);
  };

  return (
    <DashboardLayout role="customer">
      <PageHeader title="Profile" description="Manage your account information" />
      <Card className="max-w-lg border-white/10 bg-card/60">
        <CardContent className="space-y-4 p-6">
          <div><Label>Email</Label><Input value={user?.email ?? ''} disabled className="mt-1" /></div>
          <div className="grid grid-cols-2 gap-4">
            <div><Label>First Name</Label><Input value={firstName} onChange={(e) => setFirstName(e.target.value)} className="mt-1" /></div>
            <div><Label>Last Name</Label><Input value={lastName} onChange={(e) => setLastName(e.target.value)} className="mt-1" /></div>
          </div>
          <div>
            <Label>Phone</Label>
            <PhoneField value={phone} onChange={setPhone} className="mt-1" />
          </div>
          <Button onClick={handleSave} disabled={loading} className="bg-gradient-to-r from-violet-600 to-indigo-600">
            {loading ? 'Saving...' : 'Save Changes'}
          </Button>
        </CardContent>
      </Card>
    </DashboardLayout>
  );
}

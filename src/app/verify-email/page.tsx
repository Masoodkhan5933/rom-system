'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { hasSupabaseConfig, createClient } from '@/lib/supabase/client';
import MarketingNavbar from '@/components/layout/MarketingNavbar';
import MarketingFooter from '@/components/layout/MarketingFooter';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

export default function VerifyEmailPage() {
  const [status, setStatus] = useState<'checking' | 'verified' | 'pending'>('checking');

  useEffect(() => {
    if (!hasSupabaseConfig()) {
      setStatus('pending');
      return;
    }
    const supabase = createClient();
    supabase.auth.getUser().then(({ data }) => {
      if (data.user?.email_confirmed_at) setStatus('verified');
      else setStatus('pending');
    });
  }, []);

  return (
    <>
      <MarketingNavbar />
      <main className="mx-auto flex min-h-[60vh] max-w-lg items-center px-4 py-16">
        <Card className="w-full border-white/10 bg-card/60">
          <CardHeader>
            <CardTitle>Email verification</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {status === 'checking' && <p className="text-muted-foreground">Checking status...</p>}
            {status === 'verified' && (
              <>
                <p className="text-emerald-600">Your email is verified. You can continue.</p>
                <Link href="/dashboard">
                  <Button className="bg-gradient-to-r from-violet-600 to-indigo-600">
                    Go to dashboard
                  </Button>
                </Link>
              </>
            )}
            {status === 'pending' && (
              <p className="text-muted-foreground">
                Check your inbox for a verification link from Supabase Auth. After confirming,
                refresh this page or sign in again.
              </p>
            )}
          </CardContent>
        </Card>
      </main>
      <MarketingFooter />
    </>
  );
}

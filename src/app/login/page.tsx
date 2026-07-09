import MarketingNavbar from '@/components/layout/MarketingNavbar';
import MarketingFooter from '@/components/layout/MarketingFooter';
import { LoginForm } from '@/features/auth/LoginForm';

export const metadata = { title: 'Sign In' };

export default function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ redirect?: string; portal?: string }>;
}) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-violet-50 via-background to-indigo-50 dark:from-violet-950/20 dark:via-background dark:to-indigo-950/20">
      <MarketingNavbar />
      <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center px-4 py-12">
        <div className="w-full max-w-md">
          <LoginFormWrapper searchParams={searchParams} />
        </div>
      </div>
      <MarketingFooter />
    </div>
  );
}

async function LoginFormWrapper({
  searchParams,
}: {
  searchParams: Promise<{ redirect?: string; portal?: string }>;
}) {
  const params = await searchParams;
  return (
    <LoginForm
      redirectTo={params.redirect}
      portal={(params.portal as 'customer' | 'staff' | 'kitchen' | 'admin') ?? 'customer'}
    />
  );
}

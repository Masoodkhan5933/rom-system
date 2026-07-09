import MarketingNavbar from '@/components/layout/MarketingNavbar';
import MarketingFooter from '@/components/layout/MarketingFooter';
import { SignupForm } from '@/features/auth/SignupForm';

export const metadata = { title: 'Sign Up' };

export default function SignupPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-violet-50 via-background to-indigo-50 dark:from-violet-950/20 dark:via-background dark:to-indigo-950/20">
      <MarketingNavbar />
      <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center px-4 py-12">
        <div className="w-full max-w-md">
          <SignupForm />
        </div>
      </div>
      <MarketingFooter />
    </div>
  );
}

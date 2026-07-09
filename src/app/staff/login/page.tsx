import { LoginForm } from '@/features/auth/LoginForm';

export const metadata = { title: 'Staff Login' };

export default function StaffLoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-violet-50 via-background to-indigo-50 px-4">
      <div className="w-full max-w-md">
        <LoginForm portal="staff" />
      </div>
    </div>
  );
}

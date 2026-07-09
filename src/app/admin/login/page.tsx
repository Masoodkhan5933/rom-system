import { LoginForm } from '@/features/auth/LoginForm';

export const metadata = { title: 'Admin Login' };

export default function AdminLoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-50 via-background to-violet-50 px-4">
      <div className="w-full max-w-md">
        <LoginForm portal="admin" />
      </div>
    </div>
  );
}

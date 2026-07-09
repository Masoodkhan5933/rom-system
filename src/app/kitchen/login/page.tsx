import { LoginForm } from '@/features/auth/LoginForm';

export const metadata = { title: 'Kitchen Login' };

export default function KitchenLoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-orange-50 via-background to-red-50 px-4">
      <div className="w-full max-w-md">
        <LoginForm portal="kitchen" />
      </div>
    </div>
  );
}

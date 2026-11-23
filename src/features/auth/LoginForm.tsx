'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { loginSchema, type LoginInput } from '@/schemas';
import { useAuth } from '@/contexts/auth-context';
import { roleHome, portalRoles } from '@/lib/rbac/permissions';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import type { UserRole } from '@/types';

function resolvePostLoginPath(role: UserRole, redirectTo?: string): string {
  if (redirectTo && redirectTo.startsWith('/') && !redirectTo.startsWith('//')) {
    for (const [prefix, roles] of Object.entries(portalRoles)) {
      if (
        (redirectTo === prefix || redirectTo.startsWith(`${prefix}/`)) &&
        roles.includes(role)
      ) {
        return redirectTo;
      }
    }
    if (
      redirectTo.startsWith('/checkout') ||
      redirectTo.startsWith('/orders/') ||
      redirectTo.startsWith('/menu')
    ) {
      return redirectTo;
    }
  }
  return roleHome[role];
}

export function LoginForm({ redirectTo }: { redirectTo?: string }) {
  const router = useRouter();
  const { login } = useAuth();
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginInput>({ resolver: zodResolver(loginSchema) });

  const onSubmit = async (data: LoginInput) => {
    setLoading(true);
    try {
      const user = await login(data.email, data.password);
      toast.success('Welcome back!');
      router.push(resolvePostLoginPath(user.role, redirectTo));
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Invalid email or password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="border-white/10 bg-card/60 shadow-xl backdrop-blur-xl">
      <CardHeader className="text-center">
        <CardTitle className="text-2xl">Sign in</CardTitle>
        <CardDescription>
          Customers and staff use the same login. You&apos;ll be taken to your workspace
          automatically.
          <br />
          Don&apos;t have an account?{' '}
          <Link href="/signup" className="text-violet-600 hover:underline">
            Sign up
          </Link>
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input id="email" type="email" placeholder="you@example.com" {...register('email')} />
            {errors.email && <p className="text-sm text-destructive">{errors.email.message}</p>}
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="password">Password</Label>
              <Link href="/forgot-password" className="text-xs text-violet-600 hover:underline">
                Forgot password?
              </Link>
            </div>
            <Input id="password" type="password" {...register('password')} />
            {errors.password && (
              <p className="text-sm text-destructive">{errors.password.message}</p>
            )}
          </div>
          <Button
            type="submit"
            className="w-full bg-gradient-to-r from-violet-600 to-indigo-600"
            disabled={loading}
          >
            {loading ? 'Signing in...' : 'Sign In'}
          </Button>
        </form>
        <p className="mt-4 text-center text-xs text-muted-foreground">
          Demo: customer@demo.com · waiter@demo.com · kitchen@demo.com · admin@demo.com /
          Demo1234!
        </p>
      </CardContent>
    </Card>
  );
}

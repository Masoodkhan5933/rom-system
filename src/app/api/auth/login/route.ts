import { NextResponse } from 'next/server';
import { loginSchema } from '@/schemas';
import { authenticateUser } from '@/services/auth-service';
import { createSessionToken, setSessionCookie } from '@/lib/auth';
import { roleRoutes } from '@/lib/config';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid credentials' }, { status: 400 });
    }

    const user = await authenticateUser(parsed.data.email, parsed.data.password);
    if (!user) {
      return NextResponse.json({ error: 'Invalid email or password' }, { status: 401 });
    }

    const token = await createSessionToken(user);
    await setSessionCookie(token);

    return NextResponse.json({
      user,
      redirect: roleRoutes[user.role] ?? '/dashboard',
    });
  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json({ error: 'Login failed' }, { status: 500 });
  }
}

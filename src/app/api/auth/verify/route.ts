import { NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { verifyUserEmail } from '@/services/auth-service';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const token = searchParams.get('token');
  const session = await getSession();

  if (token && session && token === session.id) {
    verifyUserEmail(session.id);
    return NextResponse.redirect(new URL('/dashboard?verified=true', request.url));
  }

  if (session) {
    verifyUserEmail(session.id);
    return NextResponse.json({ verified: true });
  }

  return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
}

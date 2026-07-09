import { NextResponse } from 'next/server';
import { getAnalytics } from '@/services/order-service';
import { getSession } from '@/lib/auth';

export async function GET() {
  const session = await getSession();
  if (!session || !['manager', 'admin'].includes(session.role)) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }
  return NextResponse.json({ analytics: getAnalytics() });
}

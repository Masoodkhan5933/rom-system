import { NextResponse } from 'next/server';
import { getCoupons, createCoupon } from '@/services/order-service';
import { couponSchema } from '@/schemas';
import { getSession } from '@/lib/auth';

export async function GET() {
  const session = await getSession();
  if (!session || !['manager', 'admin'].includes(session.role)) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }
  return NextResponse.json({ coupons: getCoupons() });
}

export async function POST(request: Request) {
  const session = await getSession();
  if (!session || !['manager', 'admin'].includes(session.role)) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const body = await request.json();
  const parsed = couponSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Validation failed' }, { status: 400 });
  }

  const coupon = createCoupon(parsed.data);
  return NextResponse.json({ coupon }, { status: 201 });
}

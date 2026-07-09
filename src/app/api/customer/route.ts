import { NextResponse } from 'next/server';
import { validateCoupon } from '@/services/order-service';
import { getSession } from '@/lib/auth';
import {
  getAddresses,
  createAddress,
  deleteAddress,
  toggleFavorite,
} from '@/services/order-service';
import { updateUserProfile } from '@/services/auth-service';
import { addressSchema } from '@/schemas';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const action = searchParams.get('action');
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  if (action === 'addresses') {
    return NextResponse.json({ addresses: getAddresses(session.id) });
  }

  if (action === 'favorites') {
    const { getUserById } = await import('@/services/auth-service');
    const user = getUserById(session.id);
    return NextResponse.json({ favoriteItemIds: user?.favoriteItemIds ?? [] });
  }

  return NextResponse.json({ error: 'Unknown action' }, { status: 400 });
}

export async function POST(request: Request) {
  const body = await request.json();
  const { action } = body;

  if (action === 'validate-coupon') {
    const coupon = validateCoupon(body.code, body.subtotal);
    if (!coupon) return NextResponse.json({ error: 'Invalid coupon' }, { status: 400 });
    return NextResponse.json({ coupon });
  }

  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  if (action === 'add-address') {
    const parsed = addressSchema.safeParse(body.data);
    if (!parsed.success) return NextResponse.json({ error: 'Invalid address' }, { status: 400 });
    const address = createAddress(session.id, parsed.data);
    return NextResponse.json({ address });
  }

  if (action === 'toggle-favorite') {
    const favorites = toggleFavorite(session.id, body.itemId);
    return NextResponse.json({ favoriteItemIds: favorites });
  }

  if (action === 'update-profile') {
    const user = updateUserProfile(session.id, body.data);
    return NextResponse.json({ user: { id: user.id, firstName: user.firstName, lastName: user.lastName, phone: user.phone } });
  }

  return NextResponse.json({ error: 'Unknown action' }, { status: 400 });
}

export async function DELETE(request: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const addressId = searchParams.get('addressId');
  if (!addressId) return NextResponse.json({ error: 'Missing addressId' }, { status: 400 });

  deleteAddress(addressId, session.id);
  return NextResponse.json({ success: true });
}

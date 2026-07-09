import { NextResponse } from 'next/server';
import { orderStatusSchema } from '@/schemas';
import { getOrderById, updateOrderStatus } from '@/services/order-service';
import { getSession } from '@/lib/auth';
import { sendOrderDelivered } from '@/services/email-service';

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const session = await getSession();
    if (!session || !['waiter', 'kitchen', 'manager', 'admin'].includes(session.role)) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const { id } = await params;
    const order = getOrderById(id);
    if (!order) return NextResponse.json({ error: 'Not found' }, { status: 404 });

    const body = await request.json();
    const parsed = orderStatusSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid status' }, { status: 400 });
    }

    const updated = updateOrderStatus(id, parsed.data.status, parsed.data.note);

    if (parsed.data.status === 'delivered' || parsed.data.status === 'completed') {
      await sendOrderDelivered(updated);
    }

    return NextResponse.json({ order: updated });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Update failed';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const order = getOrderById(id);
  if (!order) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  return NextResponse.json({ order });
}

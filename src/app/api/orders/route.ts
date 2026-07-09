import { NextResponse } from 'next/server';
import { checkoutSchema } from '@/schemas';
import { createOrder, getOrderById } from '@/services/order-service';
import { getSession } from '@/lib/auth';
import { sendOrderConfirmation, sendPaymentConfirmation, sendAdminAlert } from '@/services/email-service';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = checkoutSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: parsed.error.flatten() },
        { status: 400 },
      );
    }

    const session = await getSession();
    const order = createOrder(parsed.data, session?.id);

    await Promise.allSettled([
      sendOrderConfirmation(order),
      parsed.data.paymentMethod === 'card' ? sendPaymentConfirmation(order) : Promise.resolve(),
      sendAdminAlert(`New Order ${order.orderNumber}`, `New ${order.type} order for $${(order.total / 100).toFixed(2)}`),
    ]);

    return NextResponse.json({ order });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Order failed';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const session = await getSession();
  const orderId = searchParams.get('id');

  if (orderId) {
    const order = getOrderById(orderId);
    if (!order) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    if (order.userId && order.userId !== session?.id && !['waiter', 'kitchen', 'manager', 'admin'].includes(session?.role ?? '')) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }
    return NextResponse.json({ order });
  }

  const { getOrders } = await import('@/services/order-service');
  const status = searchParams.get('status');
  const type = searchParams.get('type');
  const limit = searchParams.get('limit');

  const isStaff = session && ['waiter', 'kitchen', 'manager', 'admin'].includes(session.role);

  const orders = getOrders({
    userId: isStaff ? undefined : session?.id,
    status: status ? (status.includes(',') ? status.split(',') as never : status as never) : undefined,
    type: type ?? undefined,
    limit: limit ? Number(limit) : undefined,
  });

  return NextResponse.json({ orders });
}

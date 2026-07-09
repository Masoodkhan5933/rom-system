import { NextResponse } from 'next/server';
import { getStripe } from '@/lib/stripe';
import { getOrderById } from '@/services/order-service';
import { getDatabase, saveDatabase } from '@/services/data-store';

export async function POST(request: Request) {
  const body = await request.text();
  const sig = request.headers.get('stripe-signature');
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!sig || !webhookSecret) {
    return NextResponse.json({ error: 'Webhook not configured' }, { status: 400 });
  }

  try {
    const stripe = getStripe();
    const event = stripe.webhooks.constructEvent(body, sig, webhookSecret);

    if (event.type === 'payment_intent.succeeded') {
      const pi = event.data.object;
      const orderId = pi.metadata?.orderId;
      if (orderId) {
        const db = getDatabase();
        const order = db.orders.find((o) => o.id === orderId);
        if (order) {
          order.paymentStatus = 'paid';
          order.stripePaymentIntentId = pi.id;
          order.updatedAt = new Date().toISOString();
          saveDatabase(db);
        }
      }
    }

    if (event.type === 'charge.refunded') {
      const charge = event.data.object;
      const piId = charge.payment_intent as string;
      const db = getDatabase();
      const order = db.orders.find((o) => o.stripePaymentIntentId === piId);
      if (order) {
        order.paymentStatus = 'refunded';
        order.updatedAt = new Date().toISOString();
        saveDatabase(db);
      }
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error('Webhook error:', error);
    return NextResponse.json({ error: 'Webhook failed' }, { status: 400 });
  }
}

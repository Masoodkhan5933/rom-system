'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { loadStripe } from '@stripe/stripe-js';
import { Elements, PaymentElement, useStripe, useElements } from '@stripe/react-stripe-js';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';

const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY ?? '');

function PaymentForm({ amount, onSuccess }: { amount: number; onSuccess: (piId: string) => void }) {
  const stripe = useStripe();
  const elements = useElements();
  const [loading, setLoading] = useState(false);

  const handlePay = async () => {
    if (!stripe || !elements) return;
    setLoading(true);
    const { error, paymentIntent } = await stripe.confirmPayment({
      elements,
      redirect: 'if_required',
    });
    if (error) {
      toast.error(error.message ?? 'Payment failed');
      setLoading(false);
      return;
    }
    if (paymentIntent) onSuccess(paymentIntent.id);
    setLoading(false);
  };

  return (
    <div className="space-y-4">
      <PaymentElement />
      <Button
        onClick={handlePay}
        disabled={!stripe || loading}
        className="w-full bg-gradient-to-r from-violet-600 to-indigo-600"
      >
        {loading ? 'Processing...' : `Pay $${(amount / 100).toFixed(2)}`}
      </Button>
    </div>
  );
}

export function StripePayment({ amount, metadata, onSuccess }: {
  amount: number;
  metadata: Record<string, string>;
  onSuccess: (piId: string) => void;
}) {
  const [clientSecret, setClientSecret] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/checkout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ amount, currency: 'usd', metadata }),
    })
      .then((r) => r.json())
      .then((data) => setClientSecret(data.clientSecret));
  }, [amount, metadata]);

  if (!clientSecret) return <div className="py-8 text-center text-muted-foreground">Loading payment...</div>;

  return (
    <Elements stripe={stripePromise} options={{ clientSecret }}>
      <PaymentForm amount={amount} onSuccess={onSuccess} />
    </Elements>
  );
}

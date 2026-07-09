import { randomUUID } from 'crypto';
import { NextResponse } from 'next/server';
import { forgotPasswordSchema } from '@/schemas';
import { getUserByEmail } from '@/services/auth-service';
import { sendPasswordResetEmail } from '@/services/email-service';

const resetTokens = new Map<string, { userId: string; expires: number }>();

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = forgotPasswordSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid email' }, { status: 400 });
    }

    const user = getUserByEmail(parsed.data.email);
    if (user) {
      const token = randomUUID();
      resetTokens.set(token, { userId: user.id, expires: Date.now() + 3600000 });
      await sendPasswordResetEmail(user.email, token);
    }

    return NextResponse.json({
      message: 'If an account exists, a reset link has been sent.',
    });
  } catch {
    return NextResponse.json({ error: 'Request failed' }, { status: 500 });
  }
}

export function getResetToken(token: string) {
  const entry = resetTokens.get(token);
  if (!entry || entry.expires < Date.now()) {
    resetTokens.delete(token);
    return null;
  }
  return entry;
}

export function deleteResetToken(token: string) {
  resetTokens.delete(token);
}

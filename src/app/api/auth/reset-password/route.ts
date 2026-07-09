import { NextResponse } from 'next/server';
import { resetPasswordSchema } from '@/schemas';
import { updateUserPassword } from '@/services/auth-service';
import { getResetToken, deleteResetToken } from '../forgot-password/route';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = resetPasswordSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid input' }, { status: 400 });
    }

    const entry = getResetToken(parsed.data.token);
    if (!entry) {
      return NextResponse.json({ error: 'Invalid or expired reset link' }, { status: 400 });
    }

    await updateUserPassword(entry.userId, parsed.data.password);
    deleteResetToken(parsed.data.token);

    return NextResponse.json({ message: 'Password updated successfully' });
  } catch {
    return NextResponse.json({ error: 'Reset failed' }, { status: 500 });
  }
}

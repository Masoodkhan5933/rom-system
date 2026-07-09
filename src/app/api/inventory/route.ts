import { NextResponse } from 'next/server';
import { getIngredients, createIngredient } from '@/services/order-service';
import { ingredientSchema } from '@/schemas';
import { getSession } from '@/lib/auth';

export async function GET() {
  return NextResponse.json({ ingredients: getIngredients() });
}

export async function POST(request: Request) {
  const session = await getSession();
  if (!session || !['manager', 'admin'].includes(session.role)) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const body = await request.json();
  const parsed = ingredientSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Validation failed' }, { status: 400 });
  }

  const ingredient = createIngredient(parsed.data);
  return NextResponse.json({ ingredient }, { status: 201 });
}

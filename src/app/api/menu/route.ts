import { NextResponse } from 'next/server';
import {
  getCategories,
  getMenuItems,
  getAllMenuItems,
  createMenuItem,
} from '@/services/order-service';
import { menuItemSchema } from '@/schemas';
import { getSession } from '@/lib/auth';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const categoryId = searchParams.get('categoryId') ?? undefined;
  const search = searchParams.get('search') ?? undefined;
  const popular = searchParams.get('popular') === 'true';
  const featured = searchParams.get('featured') === 'true';
  const all = searchParams.get('all') === 'true';

  if (all) {
    const session = await getSession();
    if (!session || !['manager', 'admin'].includes(session.role)) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }
    return NextResponse.json({ items: getAllMenuItems(), categories: getCategories() });
  }

  return NextResponse.json({
    items: getMenuItems({ categoryId, search, popular, featured }),
    categories: getCategories(),
  });
}

export async function POST(request: Request) {
  const session = await getSession();
  if (!session || !['manager', 'admin'].includes(session.role)) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const body = await request.json();
  const parsed = menuItemSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Validation failed' }, { status: 400 });
  }

  const item = createMenuItem({
    ...parsed.data,
    sizes: body.sizes ?? [],
    addons: body.addons ?? [],
  });
  return NextResponse.json({ item }, { status: 201 });
}

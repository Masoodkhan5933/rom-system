import { NextResponse } from 'next/server';
import { getMenuItems, getCategories, createMenuItem } from '@/services/menu-service';
import { getRequestAuth } from '@/lib/api/auth';
import { can } from '@/lib/rbac/permissions';

export async function GET(request: Request) {
  try {
    const { user } = await getRequestAuth(request);
    const { searchParams } = new URL(request.url);
    const requested = searchParams.get('restaurantId') ?? undefined;
    const restaurantId =
      user && user.role !== 'customer' && user.role !== 'superadmin'
        ? user.restaurantId
        : requested;
    const items = await getMenuItems({
      categoryId: searchParams.get('categoryId') ?? undefined,
      search: searchParams.get('search') ?? undefined,
      popular: searchParams.get('popular') === 'true',
      featured: searchParams.get('featured') === 'true',
      availableOnly: searchParams.get('all') !== 'true',
      restaurantId,
    });
    const categories = await getCategories(restaurantId);
    return NextResponse.json({ items, categories });
  } catch (e) {
    return NextResponse.json(
      { items: [], categories: [], error: e instanceof Error ? e.message : 'Failed' },
      { status: 200 },
    );
  }
}

export async function POST(request: Request) {
  try {
    const { user } = await getRequestAuth(request);
    if (!can(user?.role, 'menu:manage')) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }
    const body = await request.json();
    const item = await createMenuItem({
      restaurantId: user?.restaurantId,
      categoryId: body.categoryId,
      subcategoryId: body.subcategoryId,
      name: body.name,
      description: body.description,
      image: body.image,
      basePrice: body.basePrice,
      sizes: body.sizes ?? [],
      addons: body.addons ?? [],
      isAvailable: body.isAvailable ?? true,
      isPopular: body.isPopular ?? false,
      isFeatured: body.isFeatured ?? false,
      prepTimeMinutes: body.prepTimeMinutes ?? 15,
      tags: body.tags ?? [],
      discountPercent: body.discountPercent,
      recipe: body.recipe,
    });
    return NextResponse.json({ item }, { status: 201 });
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : 'Failed' }, { status: 500 });
  }
}

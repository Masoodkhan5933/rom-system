import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { mapProfile } from '@/lib/mappers';
import { formatPkPhone, normalizePkPhone, PK_PHONE_ERROR } from '@/lib/phone';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    let phone: string | null = null;
    if (typeof body.phone === 'string' && body.phone.trim() && body.phone.trim() !== '+92') {
      const normalized = normalizePkPhone(body.phone);
      if (!normalized) {
        return NextResponse.json({ error: PK_PHONE_ERROR }, { status: 400 });
      }
      phone = formatPkPhone(normalized);
    }
    const supabase = await createClient();
    const origin = process.env.NEXT_PUBLIC_APP_URL ?? new URL(request.url).origin;
    const { data, error } = await supabase.auth.signUp({
      email: body.email,
      password: body.password,
      options: {
        emailRedirectTo: `${origin}/verify-email`,
        data: {
          first_name: body.firstName,
          last_name: body.lastName,
          phone,
          role: 'customer',
        },
      },
    });
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    if (!data.user) return NextResponse.json({ error: 'Signup failed' }, { status: 500 });

    try {
      const admin = createAdminClient();
      await admin
        .from('profiles')
        .update({
          first_name: body.firstName,
          last_name: body.lastName,
          phone,
          role: 'customer',
        })
        .eq('id', data.user.id);
    } catch {
      /* ignore */
    }

    const { data: profile } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', data.user.id)
      .maybeSingle();

    return NextResponse.json({
      user: profile
        ? mapProfile(profile, Boolean(data.user.email_confirmed_at))
        : {
            id: data.user.id,
            email: body.email,
            firstName: body.firstName,
            lastName: body.lastName,
            role: 'customer',
            emailVerified: false,
          },
    });
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : 'Failed' }, { status: 500 });
  }
}

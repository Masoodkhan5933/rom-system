import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { apiOk, apiError } from '@/lib/api/response';
import { signupSchema } from '@/schemas';
import { mapProfile } from '@/lib/mappers';
import { formatPkPhone, normalizePkPhone } from '@/lib/phone';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = signupSchema.safeParse(body);
    if (!parsed.success) return apiError(parsed.error.issues[0]?.message ?? 'Invalid input', 400);

    const normalizedPhone = parsed.data.phone ? normalizePkPhone(parsed.data.phone) : null;
    const phone = normalizedPhone ? formatPkPhone(normalizedPhone) : null;

    const supabase = await createClient();
    const origin = process.env.NEXT_PUBLIC_APP_URL ?? new URL(request.url).origin;

    const { data, error } = await supabase.auth.signUp({
      email: parsed.data.email,
      password: parsed.data.password,
      options: {
        emailRedirectTo: `${origin}/verify-email`,
        data: {
          first_name: parsed.data.firstName,
          last_name: parsed.data.lastName,
          phone,
          role: 'customer',
        },
      },
    });
    if (error) return apiError(error.message, 400);
    if (!data.user) return apiError('Signup failed', 500);

    // Ensure profile role
    try {
      const admin = createAdminClient();
      await admin
        .from('profiles')
        .update({
          first_name: parsed.data.firstName,
          last_name: parsed.data.lastName,
          phone,
          role: 'customer',
        })
        .eq('id', data.user.id);
    } catch {
      // service role may be missing in early setup
    }

    const { data: profile } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', data.user.id)
      .maybeSingle();

    return apiOk(
      {
        user: profile
          ? mapProfile(profile, Boolean(data.user.email_confirmed_at))
          : {
              id: data.user.id,
              email: parsed.data.email,
              firstName: parsed.data.firstName,
              lastName: parsed.data.lastName,
              role: 'customer' as const,
              emailVerified: false,
            },
        accessToken: data.session?.access_token ?? null,
        message: data.session
          ? 'Account created'
          : 'Check your email to verify your account',
      },
      { status: 201 },
    );
  } catch (e) {
    return apiError(e instanceof Error ? e.message : 'Signup failed', 500);
  }
}

import { createClient as createServerSupabase } from '@/lib/supabase/server';
import { createClient as createSupabaseJs } from '@supabase/supabase-js';
import type { SessionUser } from '@/types';
import { mapProfile } from '@/lib/mappers';

/**
 * Resolve the current user from cookie session OR Bearer token (for mobile).
 */
export async function getRequestAuth(request: Request): Promise<{
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  supabase: any;
  user: SessionUser | null;
}> {
  const authHeader = request.headers.get('authorization');
  const bearer = authHeader?.startsWith('Bearer ') ? authHeader.slice(7) : null;

  if (bearer) {
    const supabase = createSupabaseJs(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        global: { headers: { Authorization: `Bearer ${bearer}` } },
        auth: { autoRefreshToken: false, persistSession: false },
      },
    );
    const {
      data: { user: authUser },
    } = await supabase.auth.getUser();
    if (!authUser) return { supabase, user: null };

    const { data: profile } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', authUser.id)
      .maybeSingle();

    if (!profile) return { supabase, user: null };

    return {
      supabase,
      user: await withRestaurantName(supabase, mapProfile(profile, Boolean(authUser.email_confirmed_at))),
    };
  }

  const supabase = await createServerSupabase();
  const {
    data: { user: authUser },
  } = await supabase.auth.getUser();

  if (!authUser) {
    return { supabase, user: null };
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', authUser.id)
    .maybeSingle();

  if (!profile) {
    return { supabase, user: null };
  }

  return {
    supabase,
    user: await withRestaurantName(supabase, mapProfile(profile, Boolean(authUser.email_confirmed_at))),
  };
}

async function withRestaurantName(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  supabase: any,
  user: SessionUser,
): Promise<SessionUser> {
  if (!user.restaurantId) return user;
  try {
    const { data } = await supabase.from('restaurants').select('name').eq('id', user.restaurantId).maybeSingle();
    if (!data?.name) return user;
    return { ...user, restaurantName: data.name };
  } catch {
    return user;
  }
}

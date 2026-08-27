import { createAdminClient } from '@/lib/supabase/admin';
import type { ProfileUser, UserRole } from '@/types';
import { canAssignRole, canDeleteUser } from '@/lib/rbac/permissions';

export async function listUsers(): Promise<ProfileUser[]> {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw new Error(error.message);
  return (data ?? []).map((p) => ({
    id: p.id,
    email: p.email,
    firstName: p.first_name,
    lastName: p.last_name,
    phone: p.phone ?? undefined,
    role: p.role as UserRole,
    walletBalance: p.wallet_balance,
    createdAt: p.created_at,
    updatedAt: p.updated_at,
  }));
}

export async function updateUserRole(
  actorRole: UserRole,
  userId: string,
  role: UserRole,
): Promise<ProfileUser> {
  if (!canAssignRole(actorRole, role)) {
    throw new Error('You cannot assign this role');
  }
  const supabase = createAdminClient();
  const { data: target } = await supabase.from('profiles').select('role').eq('id', userId).single();
  if (!target) throw new Error('User not found');
  if (!canAssignRole(actorRole, target.role as UserRole) && actorRole !== 'superadmin') {
    throw new Error('You cannot modify this user');
  }

  const { data, error } = await supabase
    .from('profiles')
    .update({ role })
    .eq('id', userId)
    .select('*')
    .single();
  if (error) throw new Error(error.message);
  return {
    id: data.id,
    email: data.email,
    firstName: data.first_name,
    lastName: data.last_name,
    phone: data.phone ?? undefined,
    role: data.role as UserRole,
    walletBalance: data.wallet_balance,
    createdAt: data.created_at,
    updatedAt: data.updated_at,
  };
}

export async function deleteUser(actorRole: UserRole, userId: string): Promise<void> {
  const supabase = createAdminClient();
  const { data: target } = await supabase.from('profiles').select('role').eq('id', userId).single();
  if (!target) throw new Error('User not found');
  if (!canDeleteUser(actorRole, target.role as UserRole)) {
    throw new Error('You cannot delete this user');
  }
  const { error } = await supabase.auth.admin.deleteUser(userId);
  if (error) throw new Error(error.message);
}

export async function updateProfile(
  userId: string,
  patch: { firstName?: string; lastName?: string; phone?: string },
) {
  const supabase = createAdminClient();
  const payload: Record<string, unknown> = {};
  if (patch.firstName !== undefined) payload.first_name = patch.firstName;
  if (patch.lastName !== undefined) payload.last_name = patch.lastName;
  if (patch.phone !== undefined) payload.phone = patch.phone;
  const { data, error } = await supabase
    .from('profiles')
    .update(payload)
    .eq('id', userId)
    .select('*')
    .single();
  if (error) throw new Error(error.message);
  return data;
}

export async function createStaffUser(input: {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  phone?: string;
  actorRole: UserRole;
}) {
  if (!canAssignRole(input.actorRole, input.role)) {
    throw new Error('You cannot create a user with this role');
  }
  const supabase = createAdminClient();
  const { data, error } = await supabase.auth.admin.createUser({
    email: input.email,
    password: input.password,
    email_confirm: true,
    user_metadata: {
      first_name: input.firstName,
      last_name: input.lastName,
      phone: input.phone,
      role: input.role,
    },
  });
  if (error) throw new Error(error.message);
  // Ensure role is set (trigger may default to customer)
  await supabase.from('profiles').update({ role: input.role }).eq('id', data.user.id);
  return data.user;
}

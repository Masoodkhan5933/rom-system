import { createAdminClient } from '@/lib/supabase/admin';
import type { ProfileUser, UserRole } from '@/types';
import {
  canAssignRole,
  canDeleteUser,
  canManageTarget,
  visibleRolesFor,
} from '@/lib/rbac/permissions';
import { formatPkPhone, normalizePkPhone, PK_PHONE_ERROR } from '@/lib/phone';

export async function listUsers(actorRole: UserRole): Promise<ProfileUser[]> {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw new Error(error.message);

  const allowed = new Set(visibleRolesFor(actorRole));
  return (data ?? [])
    .filter((p) => allowed.has(p.role as UserRole))
    .map((p) => ({
      id: p.id,
      email: p.email,
      firstName: p.first_name,
      lastName: p.last_name,
      phone: p.phone ?? undefined,
      role: p.role as UserRole,
      createdAt: p.created_at,
      updatedAt: p.updated_at,
    }));
}

export async function updateUserRole(
  actorRole: UserRole,
  userId: string,
  role: UserRole,
  actorId?: string,
): Promise<ProfileUser> {
  if (!canAssignRole(actorRole, role)) {
    throw new Error('You cannot assign this role');
  }
  const supabase = createAdminClient();
  const { data: target } = await supabase
    .from('profiles')
    .select('id, role')
    .eq('id', userId)
    .single();
  if (!target) throw new Error('User not found');
  if (!canManageTarget(actorRole, target.role as UserRole)) {
    throw new Error('You cannot modify this user');
  }
  if (actorId && userId === actorId && role !== actorRole) {
    throw new Error('You cannot change your own role here');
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
    createdAt: data.created_at,
    updatedAt: data.updated_at,
  };
}

export async function deleteUser(
  actorRole: UserRole,
  userId: string,
  actorId?: string,
): Promise<void> {
  if (actorId && userId === actorId) {
    throw new Error('You cannot delete your own account');
  }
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
  if (patch.phone !== undefined) {
    const normalized = normalizePkPhone(patch.phone);
    if (!normalized) throw new Error(PK_PHONE_ERROR);
    payload.phone = formatPkPhone(normalized);
  }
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
  let phone = input.phone?.trim() || undefined;
  if (phone) {
    const normalized = normalizePkPhone(phone);
    if (!normalized) throw new Error(PK_PHONE_ERROR);
    phone = formatPkPhone(normalized);
  }
  const supabase = createAdminClient();
  const { data, error } = await supabase.auth.admin.createUser({
    email: input.email,
    password: input.password,
    email_confirm: true,
    user_metadata: {
      first_name: input.firstName,
      last_name: input.lastName,
      phone,
      role: input.role,
    },
  });
  if (error) throw new Error(error.message);
  await supabase
    .from('profiles')
    .update({ role: input.role, phone: phone ?? null })
    .eq('id', data.user.id);
  return data.user;
}

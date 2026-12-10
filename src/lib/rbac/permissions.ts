import type { UserRole } from '@/types';

export const ALL_ROLES: UserRole[] = [
  'superadmin',
  'admin',
  'manager',
  'waiter',
  'kitchen',
  'customer',
];

export const STAFF_ROLES: UserRole[] = [
  'superadmin',
  'admin',
  'manager',
  'waiter',
  'kitchen',
];

export const MANAGER_PLUS: UserRole[] = ['superadmin', 'admin', 'manager'];
export const ADMIN_PLUS: UserRole[] = ['superadmin', 'admin'];

export const roleHome: Record<UserRole, string> = {
  superadmin: '/admin',
  admin: '/admin',
  manager: '/admin',
  waiter: '/staff',
  kitchen: '/kitchen',
  customer: '/dashboard',
};

export const roleLabels: Record<UserRole, string> = {
  superadmin: 'Super Admin',
  admin: 'Administrator',
  manager: 'Manager',
  waiter: 'Waiter',
  kitchen: 'Kitchen Staff',
  customer: 'Customer',
};

/** Portal route prefixes → allowed roles */
export const portalRoles: Record<string, UserRole[]> = {
  '/dashboard': ['customer'],
  '/staff': ['waiter', 'manager', 'admin', 'superadmin'],
  '/kitchen': ['kitchen', 'manager', 'admin', 'superadmin'],
  '/admin': ['manager', 'admin', 'superadmin'],
};

/** Who can open Users management UI / API */
export function canManageUsers(actor: UserRole | null | undefined): boolean {
  return actor === 'superadmin' || actor === 'admin';
}

/**
 * Roles the actor is allowed to SEE in the users list.
 * - superadmin: everyone
 * - admin: never sees superadmin or other admins (only staff + customers)
 * - others: none
 */
export function visibleRolesFor(actor: UserRole): UserRole[] {
  if (actor === 'superadmin') return [...ALL_ROLES];
  if (actor === 'admin') return ['manager', 'waiter', 'kitchen', 'customer'];
  return [];
}

/** Roles the actor may assign when creating/updating users */
export function assignableRolesFor(actor: UserRole): UserRole[] {
  if (actor === 'superadmin') {
    return ['admin', 'manager', 'waiter', 'kitchen', 'customer'];
  }
  if (actor === 'admin') {
    return ['manager', 'waiter', 'kitchen', 'customer'];
  }
  return [];
}

/** Whether actor may change/delete a user who currently has targetRole */
export function canManageTarget(actor: UserRole, targetRole: UserRole): boolean {
  if (actor === 'superadmin') {
    // Superadmin manages everyone except other superadmins (protect the top role)
    return targetRole !== 'superadmin';
  }
  if (actor === 'admin') {
    return !['superadmin', 'admin'].includes(targetRole);
  }
  return false;
}

export function canAssignRole(actor: UserRole, target: UserRole): boolean {
  return assignableRolesFor(actor).includes(target);
}

export function canDeleteUser(actor: UserRole, target: UserRole): boolean {
  return canManageTarget(actor, target);
}

export function hasRole(userRole: UserRole | null | undefined, allowed: UserRole[]): boolean {
  if (!userRole) return false;
  return allowed.includes(userRole);
}

export type Permission =
  | 'menu:manage'
  | 'inventory:manage'
  | 'inventory:read'
  | 'orders:manage'
  | 'orders:kitchen'
  | 'users:manage'
  | 'coupons:manage'
  | 'settings:manage'
  | 'landing:manage'
  | 'reports:read'
  | 'tables:manage'
  | 'analytics:read'
  | 'staff:read';

const rolePermissions: Record<UserRole, Permission[]> = {
  superadmin: [
    'menu:manage',
    'inventory:manage',
    'inventory:read',
    'orders:manage',
    'orders:kitchen',
    'users:manage',
    'coupons:manage',
    'settings:manage',
    'landing:manage',
    'reports:read',
    'tables:manage',
    'analytics:read',
    'staff:read',
  ],
  admin: [
    'menu:manage',
    'inventory:manage',
    'inventory:read',
    'orders:manage',
    'orders:kitchen',
    'users:manage',
    'coupons:manage',
    'settings:manage',
    'reports:read',
    'tables:manage',
    'analytics:read',
    'staff:read',
  ],
  manager: [
    'inventory:read',
    'orders:manage',
    'orders:kitchen',
    'coupons:manage',
    'settings:manage',
    'reports:read',
    'tables:manage',
    'analytics:read',
    'staff:read',
  ],
  waiter: ['orders:manage', 'tables:manage', 'inventory:read'],
  kitchen: ['orders:kitchen', 'inventory:read'],
  customer: [],
};

export function can(role: UserRole | null | undefined, permission: Permission): boolean {
  if (!role) return false;
  return rolePermissions[role]?.includes(permission) ?? false;
}

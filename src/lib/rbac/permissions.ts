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

export function canManageUsers(actor: UserRole): boolean {
  return ADMIN_PLUS.includes(actor);
}

export function canAssignRole(actor: UserRole, target: UserRole): boolean {
  if (actor === 'superadmin') return true;
  if (actor === 'admin') {
    return !['superadmin', 'admin'].includes(target);
  }
  return false;
}

export function canDeleteUser(actor: UserRole, target: UserRole): boolean {
  if (actor === 'superadmin') return target !== 'superadmin';
  if (actor === 'admin') return !ADMIN_PLUS.includes(target);
  return false;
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
  | 'reports:read'
  | 'tables:manage'
  | 'analytics:read';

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
    'reports:read',
    'tables:manage',
    'analytics:read',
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
  ],
  manager: [
    'menu:manage',
    'inventory:manage',
    'inventory:read',
    'orders:manage',
    'orders:kitchen',
    'coupons:manage',
    'settings:manage',
    'reports:read',
    'tables:manage',
    'analytics:read',
  ],
  waiter: ['orders:manage', 'tables:manage', 'inventory:read'],
  kitchen: ['orders:kitchen', 'inventory:read'],
  customer: [],
};

export function can(role: UserRole | null | undefined, permission: Permission): boolean {
  if (!role) return false;
  return rolePermissions[role]?.includes(permission) ?? false;
}

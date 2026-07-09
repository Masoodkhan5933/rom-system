import { randomUUID } from 'crypto';
import bcrypt from 'bcryptjs';
import { getDatabase, saveDatabase } from '@/services/data-store';
import type { SessionUser, User, UserRole } from '@/types';

export async function authenticateUser(
  email: string,
  password: string,
): Promise<SessionUser | null> {
  const db = getDatabase();
  const user = db.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
  if (!user) return null;
  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) return null;
  return toSessionUser(user);
}

export function getUserById(id: string): User | undefined {
  return getDatabase().users.find((u) => u.id === id);
}

export function getUserByEmail(email: string): User | undefined {
  return getDatabase().users.find((u) => u.email.toLowerCase() === email.toLowerCase());
}

export async function createUser(data: {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phone?: string;
  role?: UserRole;
}): Promise<User> {
  const db = getDatabase();
  const existing = db.users.find((u) => u.email.toLowerCase() === data.email.toLowerCase());
  if (existing) throw new Error('Email already registered');

  const now = new Date().toISOString();
  const user: User = {
    id: randomUUID(),
    email: data.email.toLowerCase(),
    passwordHash: await bcrypt.hash(data.password, 10),
    firstName: data.firstName,
    lastName: data.lastName,
    phone: data.phone,
    role: data.role ?? 'customer',
    emailVerified: false,
    walletBalance: 0,
    favoriteItemIds: [],
    createdAt: now,
    updatedAt: now,
  };
  db.users.push(user);
  saveDatabase(db);
  return user;
}

export async function updateUserPassword(userId: string, newPassword: string): Promise<void> {
  const db = getDatabase();
  const user = db.users.find((u) => u.id === userId);
  if (!user) throw new Error('User not found');
  user.passwordHash = await bcrypt.hash(newPassword, 10);
  user.updatedAt = new Date().toISOString();
  saveDatabase(db);
}

export function verifyUserEmail(userId: string): void {
  const db = getDatabase();
  const user = db.users.find((u) => u.id === userId);
  if (!user) return;
  user.emailVerified = true;
  user.updatedAt = new Date().toISOString();
  saveDatabase(db);
}

export function updateUserProfile(
  userId: string,
  data: Partial<Pick<User, 'firstName' | 'lastName' | 'phone'>>,
): User {
  const db = getDatabase();
  const user = db.users.find((u) => u.id === userId);
  if (!user) throw new Error('User not found');
  Object.assign(user, data, { updatedAt: new Date().toISOString() });
  saveDatabase(db);
  return user;
}

export function getAllUsers(): Omit<User, 'passwordHash'>[] {
  return getDatabase().users.map(({ passwordHash: _, ...user }) => user);
}

export function updateUserRole(userId: string, role: UserRole): void {
  const db = getDatabase();
  const user = db.users.find((u) => u.id === userId);
  if (!user) throw new Error('User not found');
  user.role = role;
  user.updatedAt = new Date().toISOString();
  saveDatabase(db);
}

export function deleteUser(userId: string): void {
  const db = getDatabase();
  db.users = db.users.filter((u) => u.id !== userId);
  db.addresses = db.addresses.filter((a) => a.userId !== userId);
  saveDatabase(db);
}

function toSessionUser(user: User): SessionUser {
  return {
    id: user.id,
    email: user.email,
    firstName: user.firstName,
    lastName: user.lastName,
    role: user.role,
    emailVerified: user.emailVerified,
  };
}

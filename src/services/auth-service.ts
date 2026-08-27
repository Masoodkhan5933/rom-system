/** @deprecated Use Supabase auth routes + user-service. */
export async function authenticateUser(): Promise<never> {
  throw new Error('auth-service removed — use /api/auth/login (Supabase)');
}

export async function createUser(): Promise<never> {
  throw new Error('auth-service removed — use /api/auth/signup (Supabase)');
}

export async function getUserByEmail(): Promise<never> {
  throw new Error('auth-service removed');
}

export async function updateUserPassword(): Promise<never> {
  throw new Error('auth-service removed');
}

export async function verifyUserEmail(): Promise<never> {
  throw new Error('auth-service removed');
}

export async function getAllUsers(): Promise<never> {
  throw new Error('Use user-service.listUsers');
}

export async function updateUserRole(): Promise<never> {
  throw new Error('Use user-service.updateUserRole');
}

export async function deleteUser(): Promise<never> {
  throw new Error('Use user-service.deleteUser');
}

export async function updateUserProfile(): Promise<never> {
  throw new Error('Use user-service.updateProfile');
}

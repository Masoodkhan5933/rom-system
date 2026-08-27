/** @deprecated JSON store removed — use Supabase services. */
export function getDatabase(): never {
  throw new Error('JSON data-store removed. Configure Supabase.');
}

export function saveDatabase(): never {
  throw new Error('JSON data-store removed. Configure Supabase.');
}

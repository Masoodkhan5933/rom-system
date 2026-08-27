/**
 * Creates demo auth users + assigns roles.
 * Requires NEXT_PUBLIC_SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY in env.
 *
 * Usage: node --env-file=.env.local scripts/seed-demo-users.mjs
 */
import { createClient } from '@supabase/supabase-js';

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !key) {
  console.error('Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY');
  process.exit(1);
}

const supabase = createClient(url, key, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const DEMO_PASSWORD = 'Demo1234!';

const users = [
  { email: 'superadmin@demo.com', first_name: 'Sam', last_name: 'Super', role: 'superadmin', phone: '+1 555-0100' },
  { email: 'admin@demo.com', first_name: 'Sarah', last_name: 'Williams', role: 'admin', phone: '+1 555-0104' },
  { email: 'manager@demo.com', first_name: 'David', last_name: 'Brown', role: 'manager', phone: '+1 555-0105' },
  { email: 'waiter@demo.com', first_name: 'Maria', last_name: 'Garcia', role: 'waiter', phone: '+1 555-0102' },
  { email: 'kitchen@demo.com', first_name: 'James', last_name: 'Chen', role: 'kitchen', phone: '+1 555-0103' },
  {
    email: 'customer@demo.com',
    first_name: 'Alex',
    last_name: 'Johnson',
    role: 'customer',
    phone: '+1 555-0101',
    wallet: 2500,
  },
];

for (const u of users) {
  const { data: listed } = await supabase.auth.admin.listUsers({ perPage: 200 });
  const existing = listed?.users?.find((x) => x.email === u.email);
  let userId = existing?.id;

  if (!userId) {
    const { data, error } = await supabase.auth.admin.createUser({
      email: u.email,
      password: DEMO_PASSWORD,
      email_confirm: true,
      user_metadata: {
        first_name: u.first_name,
        last_name: u.last_name,
        phone: u.phone,
        role: u.role,
      },
    });
    if (error) {
      console.error('Create failed', u.email, error.message);
      continue;
    }
    userId = data.user.id;
    console.log('Created', u.email);
  } else {
    console.log('Exists', u.email);
  }

  const { error: profileError } = await supabase
    .from('profiles')
    .update({
      role: u.role,
      first_name: u.first_name,
      last_name: u.last_name,
      phone: u.phone,
      wallet_balance: u.wallet ?? 0,
    })
    .eq('id', userId);

  if (profileError) console.error('Profile update failed', u.email, profileError.message);
  else console.log('Role set', u.email, '->', u.role);
}

console.log('\nAll demo passwords:', DEMO_PASSWORD);

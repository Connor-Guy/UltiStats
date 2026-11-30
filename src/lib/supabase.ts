import { createClient } from '@supabase/supabase-js';

// These come from the .env.local file (see .env.example).
// The publishable key is safe to have in browser code: the database's
// security rules (supabase/schema.sql) decide what each user can do.
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabasePublishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

if (!supabaseUrl || !supabasePublishableKey) {
  throw new Error(
    'Missing Supabase settings. Copy .env.example to .env.local and fill in your project URL and publishable key.'
  );
}

// Safety check: a SECRET key bypasses all security rules, and anything in
// this file ends up in the website where anyone can read it. Refuse to run
// if someone pastes the secret key by mistake.
if (supabasePublishableKey.startsWith('sb_secret_')) {
  throw new Error(
    'A Supabase SECRET key was found in .env.local. Never use the secret key in the website. ' +
      'Replace it with the publishable key (starts with sb_publishable_), and rotate the secret key in the Supabase dashboard.'
  );
}

export const supabase = createClient(supabaseUrl, supabasePublishableKey);

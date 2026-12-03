import { createClient } from '@supabase/supabase-js';

// publishable key is fine to be public, RLS protects the data
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabasePublishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

if (!supabaseUrl || !supabasePublishableKey) {
  throw new Error(
    'Missing Supabase settings. Copy .env.example to .env.local and fill in your project URL and publishable key.'
  );
}

// never ship the secret key
if (supabasePublishableKey.startsWith('sb_secret_')) {
  throw new Error(
    'A Supabase SECRET key was found in .env.local. Never use the secret key in the website. ' +
      'Replace it with the publishable key (starts with sb_publishable_), and rotate the secret key in the Supabase dashboard.'
  );
}

export const supabase = createClient(supabaseUrl, supabasePublishableKey);

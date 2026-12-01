import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://irjbmrmreoyekfedueat.supabase.co';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlyamJtcm1yZW95ZWtmZWR1ZWF0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzQ5MDc0MTQsImV4cCI6MjA5MDQ4MzQxNH0.1m9L-bm320lQxbMiJ_uOw9PApd0pZdfjWjym6Xa_JHI';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export const getServiceSupabase = () => {
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || supabaseAnonKey;
  return createClient(supabaseUrl, serviceKey);
};

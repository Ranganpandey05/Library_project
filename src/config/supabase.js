import { createClient } from '@supabase/supabase-js';

/**
 * SUPABASE SETUP GUIDE:
 * 1. Go to https://supabase.com and create a new project
 * 2. Get your Project URL and Anon Key from Settings > API
 * 3. Replace the values below with your actual credentials
 * 4. Run the SQL schema provided in docs/DATABASE_SCHEMA.sql
 */

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Debug: Log if credentials are loaded
console.log('[SUPABASE CONFIG] SUPABASE_URL loaded:', !!SUPABASE_URL);
console.log('[SUPABASE CONFIG] SUPABASE_ANON_KEY loaded:', !!SUPABASE_ANON_KEY);

if (!SUPABASE_URL) {
  console.error('[SUPABASE CONFIG] ❌ VITE_SUPABASE_URL not found in environment variables');
  console.error('[SUPABASE CONFIG] Make sure .env.local exists with VITE_SUPABASE_URL=...');
}

if (!SUPABASE_ANON_KEY) {
  console.error('[SUPABASE CONFIG] ❌ VITE_SUPABASE_ANON_KEY not found in environment variables');
  console.error('[SUPABASE CONFIG] Make sure .env.local exists with VITE_SUPABASE_ANON_KEY=...');
}

if (SUPABASE_URL && SUPABASE_ANON_KEY) {
  console.log('[SUPABASE CONFIG] ✅ Credentials found, initializing Supabase client');
  console.log('[SUPABASE CONFIG] URL:', SUPABASE_URL.substring(0, 30) + '...');
  console.log('[SUPABASE CONFIG] Key length:', SUPABASE_ANON_KEY.length);
}

// Initialize Supabase Client
const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true
  }
});

console.log('[SUPABASE CONFIG] ✅ Client created successfully');

/**
 * Supabase tables structure:
 * - users (id, email, role, full_name, college_id, created_at)
 * - librarians (id, user_id, employee_id, created_at)
 * - books (id, title, author, isbn, category, cover_url, available_count, total_count, created_at)
 * - book_issues (id, student_id, book_id, issue_date, due_date, return_date, fine_amount, created_at)
 */

export default supabase;

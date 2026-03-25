import { createBrowserClient } from '@supabase/ssr'

// This creates a "Client" that works perfectly inside your 
// Signup and Login pages (Browser)
export const createClient = () =>
  createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )

// We export a simple instance we can use anywhere
export const supabase = createClient()
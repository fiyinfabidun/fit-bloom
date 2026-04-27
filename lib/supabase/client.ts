import { createBrowserClient } from '@supabase/ssr'

// Module-level singleton — prevents duplicate lock errors in React Strict Mode
// where components mount twice in development.
let client: ReturnType<typeof createBrowserClient> | undefined

export function createClient() {
  if (!client) {
    client = createBrowserClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    )
  }
  return client
}

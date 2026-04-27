'use client'

import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  type ReactNode,
} from 'react'
import type { User, Session } from '@supabase/supabase-js'
import { createClient } from '@/lib/supabase/client'
import type { Profile } from '@/types'
import { todayISO } from '@/lib/utils'

// Grab the singleton once at module level — never recreated on re-renders
const supabase = createClient()

interface AppContextType {
  user: User | null
  profile: Profile | null
  selectedDate: string
  setSelectedDate: (date: string) => void
  refreshProfile: () => Promise<void>
  loading: boolean
}

const AppContext = createContext<AppContextType | null>(null)

export function AppProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [selectedDate, setSelectedDate] = useState(todayISO())
  const [loading, setLoading] = useState(true)

  const fetchProfile = useCallback(
    async (userId: string, userEmail?: string) => {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('user_id', userId)
        .single()

      if (data) {
        setProfile(data as Profile)
        return
      }

      // Profile missing — user signed up before the schema was applied.
      // Create one now so the app works immediately.
      if (error?.code === 'PGRST116') {
        const fallbackName = userEmail ? userEmail.split('@')[0] : 'User'
        const { data: created } = await supabase
          .from('profiles')
          .insert({ user_id: userId, name: fallbackName })
          .select()
          .single()
        if (created) setProfile(created as Profile)
      }
    },
    []
  )

  useEffect(() => {
    const init = async () => {
      const {
        data: { user: currentUser },
      } = await supabase.auth.getUser()
      setUser(currentUser)
      if (currentUser) await fetchProfile(currentUser.id, currentUser.email)
      setLoading(false)
    }

    init()

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (_event: string, session: Session | null) => {
      const u = session?.user ?? null
      setUser(u)
      if (u) {
        await fetchProfile(u.id, u.email)
      } else {
        setProfile(null)
      }
    })

    return () => subscription.unsubscribe()
  }, [fetchProfile])

  const refreshProfile = useCallback(async () => {
    if (user) await fetchProfile(user.id)
  }, [user, fetchProfile])

  return (
    <AppContext.Provider
      value={{ user, profile, selectedDate, setSelectedDate, refreshProfile, loading }}
    >
      {children}
    </AppContext.Provider>
  )
}

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used inside AppProvider')
  return ctx
}

'use client'

import { useEffect, useState, useCallback } from 'react'
import { createClient } from '@/lib/supabase/client'

const supabase = createClient()

export function useWater(userId: string | undefined, date: string) {
  const [glasses, setGlasses] = useState(0)
  const [loading, setLoading] = useState(true)

  const fetch = useCallback(async () => {
    if (!userId) return
    setLoading(true)
    const { data } = await supabase
      .from('water_logs')
      .select('glasses')
      .eq('user_id', userId)
      .eq('date', date)
      .maybeSingle()
    setGlasses(data?.glasses ?? 0)
    setLoading(false)
  }, [userId, date])

  useEffect(() => {
    fetch()
  }, [fetch])

  const setWater = async (count: number) => {
    if (!userId) return
    const val = Math.max(0, count)
    setGlasses(val)
    await supabase
      .from('water_logs')
      .upsert({ user_id: userId, date, glasses: val }, { onConflict: 'user_id,date' })
  }

  const increment = () => setWater(glasses + 1)
  const decrement = () => setWater(Math.max(0, glasses - 1))

  return { glasses, loading, increment, decrement, setWater, refetch: fetch }
}

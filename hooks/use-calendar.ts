'use client'

import { useEffect, useState, useCallback } from 'react'
import { createClient } from '@/lib/supabase/client'
import type { DayStats, Profile } from '@/types'
import { format, getDaysInMonth, startOfMonth } from 'date-fns'

const supabase = createClient()

export function useCalendar(
  userId: string | undefined,
  year: number,
  month: number,
  profile: Profile | null
) {
  const [dayStats, setDayStats] = useState<Record<string, DayStats>>({})
  const [loading, setLoading] = useState(true)

  const fetch = useCallback(async () => {
    if (!userId || !profile) return
    setLoading(true)

    const firstDay = format(startOfMonth(new Date(year, month - 1)), 'yyyy-MM-dd')
    const daysInMonth = getDaysInMonth(new Date(year, month - 1))
    const lastDay = `${year}-${String(month).padStart(2, '0')}-${String(daysInMonth).padStart(2, '0')}`

    const [mealsRes, waterRes] = await Promise.all([
      supabase
        .from('meals')
        .select('date, calories, protein')
        .eq('user_id', userId)
        .gte('date', firstDay)
        .lte('date', lastDay),
      supabase
        .from('water_logs')
        .select('date, glasses')
        .eq('user_id', userId)
        .gte('date', firstDay)
        .lte('date', lastDay),
    ])

    const calMap: Record<string, { calories: number; protein: number }> = {}
    for (const m of mealsRes.data ?? []) {
      const d = m.date as string
      if (!calMap[d]) calMap[d] = { calories: 0, protein: 0 }
      calMap[d].calories += m.calories as number
      calMap[d].protein += m.protein as number
    }

    const waterMap: Record<string, number> = {}
    for (const w of waterRes.data ?? []) {
      waterMap[w.date as string] = w.glasses as number
    }

    const stats: Record<string, DayStats> = {}
    for (let day = 1; day <= daysInMonth; day++) {
      const date = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`
      const calories = calMap[date]?.calories ?? 0
      const protein = calMap[date]?.protein ?? 0
      const water = waterMap[date] ?? 0
      const any_data = calories > 0 || water > 0

      stats[date] = {
        date,
        calories,
        protein,
        water,
        calorie_goal_met: calories >= profile.daily_calorie_goal,
        protein_goal_met: protein >= profile.daily_protein_goal,
        water_goal_met: water >= profile.daily_water_goal,
        all_goals_met:
          calories >= profile.daily_calorie_goal &&
          protein >= profile.daily_protein_goal &&
          water >= profile.daily_water_goal,
        any_data,
      }
    }

    setDayStats(stats)
    setLoading(false)
  }, [userId, year, month, profile])

  useEffect(() => {
    fetch()
  }, [fetch])

  const streak = (() => {
    if (!Object.keys(dayStats).length) return 0
    const today = new Date()
    let count = 0
    for (let i = 0; i < 365; i++) {
      const d = new Date(today)
      d.setDate(d.getDate() - i)
      const dateStr = format(d, 'yyyy-MM-dd')
      const s = dayStats[dateStr]
      if (s?.all_goals_met) count++
      else break
    }
    return count
  })()

  return { dayStats, loading, streak, refetch: fetch }
}

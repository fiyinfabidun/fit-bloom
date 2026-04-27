'use client'

import { useEffect, useState, useCallback } from 'react'
import { createClient } from '@/lib/supabase/client'
import type { Meal, MealType } from '@/types'

const supabase = createClient()

export function useMeals(userId: string | undefined, date: string) {
  const [meals, setMeals] = useState<Meal[]>([])
  const [loading, setLoading] = useState(true)

  const fetch = useCallback(async () => {
    if (!userId) return
    setLoading(true)
    const { data } = await supabase
      .from('meals')
      .select('*')
      .eq('user_id', userId)
      .eq('date', date)
      .order('created_at', { ascending: true })
    setMeals((data as Meal[]) ?? [])
    setLoading(false)
  }, [userId, date])

  useEffect(() => {
    fetch()
  }, [fetch])

  const addMeal = async (payload: {
    meal_type: MealType
    food_name: string
    calories: number
    protein: number
  }) => {
    if (!userId) return
    const { data, error } = await supabase
      .from('meals')
      .insert({ ...payload, user_id: userId, date })
      .select()
      .single()
    if (!error && data) setMeals((prev) => [...prev, data as Meal])
  }

  const deleteMeal = async (id: string) => {
    const { error } = await supabase.from('meals').delete().eq('id', id)
    if (!error) setMeals((prev) => prev.filter((m) => m.id !== id))
  }

  const totals = meals.reduce(
    (acc, m) => ({ calories: acc.calories + m.calories, protein: acc.protein + m.protein }),
    { calories: 0, protein: 0 }
  )

  return { meals, loading, addMeal, deleteMeal, totals, refetch: fetch }
}

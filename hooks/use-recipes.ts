'use client'

import { useEffect, useState, useCallback } from 'react'
import { createClient } from '@/lib/supabase/client'
import type { Recipe } from '@/types'

const supabase = createClient()

export function useRecipes(userId: string | undefined) {
  const [recipes, setRecipes] = useState<Recipe[]>([])
  const [loading, setLoading] = useState(true)

  const fetch = useCallback(async () => {
    if (!userId) return
    setLoading(true)
    const { data } = await supabase
      .from('recipes')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
    setRecipes((data as Recipe[]) ?? [])
    setLoading(false)
  }, [userId])

  useEffect(() => {
    fetch()
  }, [fetch])

  const addRecipe = async (payload: {
    name: string
    ingredients: string
    directions: string[]  // ADDED
    image_url?: string | null  // ADDED
    calories: number
    protein: number
  }) => {
    if (!userId) return
    const { data, error } = await supabase
      .from('recipes')
      .insert({ 
        ...payload, 
        user_id: userId,
        directions: payload.directions || [], // Ensure it's an array
        image_url: payload.image_url || null
      })
      .select()
      .single()
    if (!error && data) setRecipes((prev) => [data as Recipe, ...prev])
  }

  const deleteRecipe = async (id: string) => {
    const { error } = await supabase.from('recipes').delete().eq('id', id)
    if (!error) setRecipes((prev) => prev.filter((r) => r.id !== id))
  }

  return { recipes, loading, addRecipe, deleteRecipe, refetch: fetch }
}
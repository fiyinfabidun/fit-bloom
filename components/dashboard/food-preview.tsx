'use client'

import Link from 'next/link'
import { ArrowRight, Utensils } from 'lucide-react'
import { Card, CardHeader, CardContent } from '@/components/ui/card'
import type { Meal, MealType } from '@/types'
import { cn } from '@/lib/utils'

interface FoodPreviewProps {
  meals: Meal[]
  calorieGoal: number
  selectedDate: string
}

const MEAL_META: Record<MealType, { label: string; emoji: string; bg: string; text: string }> = {
  breakfast: { label: 'Breakfast', emoji: '🌅', bg: 'bg-amber-50', text: 'text-amber-700' },
  lunch:     { label: 'Lunch',     emoji: '☀️', bg: 'bg-orange-50', text: 'text-orange-700' },
  dinner:    { label: 'Dinner',    emoji: '🌙', bg: 'bg-indigo-50', text: 'text-indigo-700' },
  snack:     { label: 'Snacks',    emoji: '🍎', bg: 'bg-sage-50',   text: 'text-sage-700' },
}

const ORDER: MealType[] = ['breakfast', 'lunch', 'dinner', 'snack']

export function FoodPreview({ meals, calorieGoal, selectedDate }: FoodPreviewProps) {
  const totalCal = meals.reduce((s, m) => s + m.calories, 0)
  const pct = Math.min((totalCal / (calorieGoal || 1)) * 100, 100)

  const grouped = ORDER.reduce<Record<MealType, Meal[]>>(
    (acc, t) => { acc[t] = meals.filter((m) => m.meal_type === t); return acc },
    { breakfast: [], lunch: [], dinner: [], snack: [] }
  )

  const hasAny = meals.length > 0

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-warm-100">
              <Utensils size={14} className="text-warm-500" />
            </div>
            <h3 className="text-sm font-semibold text-warm-800">
              Today&apos;s Food
            </h3>
          </div>
          <Link
            href="/food"
            className="flex items-center gap-1 text-xs font-medium text-sage-600 hover:text-sage-700 transition-colors"
          >
            Full log <ArrowRight size={12} />
          </Link>
        </div>
        {hasAny && (
          <div className="mt-2.5">
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs text-warm-500">{totalCal} / {calorieGoal} kcal</span>
              <span className={cn('text-[10px] font-medium', pct >= 100 ? 'text-amber-500' : 'text-sage-500')}>
                {pct >= 100 ? 'Goal reached' : `${Math.round(pct)}%`}
              </span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-warm-100 overflow-hidden">
              <div
                className="h-full rounded-full bg-bloom-400 transition-all duration-500"
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>
        )}
      </CardHeader>

      <CardContent>
        {!hasAny ? (
          <div className="flex flex-col items-center gap-2 py-4 text-center">
            <p className="text-sm text-warm-400">Nothing logged yet for this day.</p>
            <Link
              href="/food"
              className="text-xs font-medium text-sage-600 hover:underline"
            >
              Add your first meal →
            </Link>
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            {ORDER.map((type) => {
              const items = grouped[type]
              if (items.length === 0) return null
              const meta = MEAL_META[type]
              const subtotal = items.reduce((s, m) => s + m.calories, 0)
              return (
                <div key={type} className="rounded-xl bg-warm-50 p-3">
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="flex items-center gap-1.5">
                      <span className={cn('flex h-5 w-5 items-center justify-center rounded-md text-[10px]', meta.bg)}>
                        {meta.emoji}
                      </span>
                      <span className="text-xs font-semibold text-warm-700">{meta.label}</span>
                    </div>
                    <span className="text-[10px] font-medium text-warm-500">{subtotal} kcal</span>
                  </div>
                  <ul className="flex flex-col gap-1">
                    {items.map((m) => (
                      <li key={m.id} className="flex items-center justify-between">
                        <span className="text-xs text-warm-600 truncate mr-2">{m.food_name}</span>
                        <span className="text-[10px] text-warm-400 shrink-0">{m.calories} kcal</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )
            })}
          </div>
        )}
      </CardContent>
    </Card>
  )
}

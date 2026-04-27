'use client'

import { Zap, Dumbbell } from 'lucide-react'
import { useApp } from '@/context/app-context'
import { useMeals } from '@/hooks/use-meals'
import { MealSection } from '@/components/food/meal-section'
import { TopBar } from '@/components/layout/top-bar'
import { Card } from '@/components/ui/card'
import type { MealType } from '@/types'
import { formatDate } from '@/lib/utils'
import { parseISO } from 'date-fns'

const MEAL_ORDER: MealType[] = ['breakfast', 'lunch', 'dinner', 'snack']

export default function FoodPage() {
  const { user, profile, selectedDate } = useApp()
  const { meals, addMeal, deleteMeal, totals } = useMeals(user?.id, selectedDate)

  const calorieGoal = profile?.daily_calorie_goal ?? 2000
  const proteinGoal = profile?.daily_protein_goal ?? 150

  const mealsByType = MEAL_ORDER.reduce<Record<MealType, typeof meals>>(
    (acc, type) => {
      acc[type] = meals.filter((m) => m.meal_type === type)
      return acc
    },
    { breakfast: [], lunch: [], dinner: [], snack: [] }
  )

  const calPct = Math.min((totals.calories / calorieGoal) * 100, 100)
  const proteinPct = Math.min((totals.protein / proteinGoal) * 100, 100)

  return (
    <div className="flex flex-col animate-fade-in">
      <TopBar />
      <div className="px-4 lg:px-6 flex flex-col gap-5 pb-6">
        {/* Header */}
        <div>
          <h1 className="text-xl font-bold text-warm-900">Food Log</h1>
          <p className="text-sm text-warm-400 mt-0.5">
            {formatDate(selectedDate, 'EEEE, MMMM d')}
          </p>
        </div>

        {/* Daily summary */}
        <Card className="p-4">
          <h2 className="text-xs font-semibold text-warm-500 uppercase tracking-wide mb-3">
            Daily Summary
          </h2>
          <div className="flex flex-col gap-3">
            {/* Calories */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <div className="flex items-center gap-1.5">
                  <Zap size={13} className="text-bloom-500" />
                  <span className="text-sm font-medium text-warm-700">Calories</span>
                </div>
                <span className="text-sm font-semibold text-warm-900">
                  {totals.calories}
                  <span className="text-warm-400 font-normal"> / {calorieGoal} kcal</span>
                </span>
              </div>
              <div className="h-2 w-full rounded-full bg-warm-100 overflow-hidden">
                <div
                  className="h-full rounded-full bg-bloom-400 transition-all duration-500"
                  style={{ width: `${calPct}%` }}
                />
              </div>
            </div>

            {/* Protein */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <div className="flex items-center gap-1.5">
                  <Dumbbell size={13} className="text-blue-500" />
                  <span className="text-sm font-medium text-warm-700">Protein</span>
                </div>
                <span className="text-sm font-semibold text-warm-900">
                  {Math.round(totals.protein)}g
                  <span className="text-warm-400 font-normal"> / {proteinGoal}g</span>
                </span>
              </div>
              <div className="h-2 w-full rounded-full bg-warm-100 overflow-hidden">
                <div
                  className="h-full rounded-full bg-blue-400 transition-all duration-500"
                  style={{ width: `${proteinPct}%` }}
                />
              </div>
            </div>
          </div>
        </Card>

        {/* Meal sections */}
        <div className=" grid grid-cols-2  gap-3">
          {MEAL_ORDER.map((type) => (
            <MealSection
              key={type}
              mealType={type}
              meals={mealsByType[type]}
              onAdd={addMeal}
              onDelete={deleteMeal}
            />
          ))}
        </div>
      </div>
    </div>
  )
}
